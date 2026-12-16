import logging
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List

from app.schemas.roteiro import (
    HUInput, AnalyzeResponse, HistoricoItem, HistoricoDetalhe, RegenerateInput,
    ConfiguracaoResponse, ConfiguracaoUpdate,
)
from app.schemas.template import TemplateInput, TemplateResponse
from app.models.template import TemplateRoteiro
from app.services.analyzer import AnalyzerService
from app.services.historico import HistoricoService
from app.generators.jira_generator import gerar_jira_wiki
from app.generators.dokuwiki_generator import gerar_dokuwiki
from app.rules.validator import validar
from app.core.database import get_db
from app.core import config_store


logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/v1", tags=["roteiro"])
analyzer = AnalyzerService()


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze_hu(data: HUInput, db: Session = Depends(get_db)):
    if not data.texto.strip():
        raise HTTPException(status_code=400, detail="A HU não pode estar vazia.")

    resultado = await analyzer.analyze_hu(data.texto)

    if not resultado.erro and resultado.analise.casos_teste:
        try:
            HistoricoService(db).salvar(
                analise=resultado.analise,
                hu_original=data.texto,
                jira_wiki=resultado.jira_wiki,
                dokuwiki=resultado.dokuwiki,
                validacao=resultado.validacao,
            )
        except Exception:
            logger.exception("Erro ao salvar roteiro no histórico")

    return resultado


def _valor_meta(meta: dict, chave: str, valor_analise: str, padrao: str) -> str:
    valor = meta.get(chave)
    if isinstance(valor, str) and valor.strip():
        return valor.strip()
    if isinstance(valor_analise, str) and valor_analise.strip():
        return valor_analise.strip()
    return padrao


def _resolver_meta(analise, meta: dict | None = None) -> dict:
    meta = meta or {}
    return {
        "usuario_senha": _valor_meta(meta, "usuario_senha", analise.usuario_senha, "(a preencher)"),
        "tipo_demanda": _valor_meta(meta, "tipo_demanda", analise.tipo_demanda, "Nova funcionalidade"),
        "tipo_demanda_outros": _valor_meta(meta, "tipo_demanda_outros", analise.tipo_demanda_outros, ""),
        "tipo_teste": _valor_meta(meta, "tipo_teste", analise.tipo_teste_sugerido, "Funcional"),
    }


@router.post("/regenerate", response_model=AnalyzeResponse)
def regenerate(data: RegenerateInput):
    meta = _resolver_meta(data.analise, data.meta)
    jira_wiki = gerar_jira_wiki(data.analise, meta)
    dokuwiki = gerar_dokuwiki(data.analise, meta)
    validacao = validar(data.analise, data.hu_original, jira_wiki)
    return AnalyzeResponse(
        analise=data.analise,
        quantidade_palavras=len(data.hu_original.split()),
        jira_wiki=jira_wiki,
        dokuwiki=dokuwiki,
        validacao=validacao,
    )


@router.get("/templates", response_model=List[TemplateResponse])
def listar_templates(db: Session = Depends(get_db)):
    return db.query(TemplateRoteiro).order_by(TemplateRoteiro.nome.asc()).all()


@router.post("/templates", response_model=TemplateResponse, status_code=201)
def criar_template(data: TemplateInput, db: Session = Depends(get_db)):
    template = TemplateRoteiro(**data.model_dump())
    db.add(template)
    db.commit()
    db.refresh(template)
    return template


@router.put("/templates/{template_id}", response_model=TemplateResponse)
def atualizar_template(template_id: int, data: TemplateInput, db: Session = Depends(get_db)):
    template = db.query(TemplateRoteiro).filter(TemplateRoteiro.id == template_id).first()
    if not template:
        raise HTTPException(status_code=404, detail="Template não encontrado.")
    for campo, valor in data.model_dump().items():
        setattr(template, campo, valor)
    db.commit()
    db.refresh(template)
    return template


@router.delete("/templates/{template_id}")
def excluir_template(template_id: int, db: Session = Depends(get_db)):
    template = db.query(TemplateRoteiro).filter(TemplateRoteiro.id == template_id).first()
    if not template:
        raise HTTPException(status_code=404, detail="Template não encontrado.")
    db.delete(template)
    db.commit()
    return {"ok": True}


@router.get("/historico", response_model=List[HistoricoItem])
def listar_historico(db: Session = Depends(get_db)):
    return HistoricoService(db).listar()


@router.get("/historico/{roteiro_id}", response_model=HistoricoDetalhe)
def obter_historico(roteiro_id: int, db: Session = Depends(get_db)):
    item = HistoricoService(db).buscar(roteiro_id)
    if not item:
        raise HTTPException(status_code=404, detail="Roteiro não encontrado.")
    return item


@router.delete("/historico/{roteiro_id}")
def excluir_historico(roteiro_id: int, db: Session = Depends(get_db)):
    ok = HistoricoService(db).excluir(roteiro_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Roteiro não encontrado.")
    return {"ok": True}


@router.get("/estatisticas")
def estatisticas(db: Session = Depends(get_db)):
    from app.models.roteiro import RoteiroSalvo
    total_roteiros = db.query(RoteiroSalvo).count()
    total_cts = db.query(func.coalesce(func.sum(RoteiroSalvo.quantidade_cts), 0)).scalar() or 0
    hus_distintas = db.query(RoteiroSalvo.hu_original).distinct().count()
    return {"total_roteiros": total_roteiros, "total_cts": int(total_cts), "total_hus": hus_distintas}


@router.get("/configuracoes", response_model=ConfiguracaoResponse)
def obter_configuracoes():
    return ConfiguracaoResponse(**config_store.get())


@router.put("/configuracoes", response_model=ConfiguracaoResponse)
def atualizar_configuracoes(data: ConfiguracaoUpdate):
    cfg = config_store.atualizar(data.model_dump(exclude_none=True))
    return ConfiguracaoResponse(**cfg)
