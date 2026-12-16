from app.api.routes import _resolver_meta, regenerate
from app.schemas.roteiro import AnaliseHU, RegenerateInput


def test_meta_editada_tem_precedencia_sobre_analise():
    analise = AnaliseHU(
        usuario_senha="usuário da HU",
        tipo_demanda="Melhoria",
        tipo_teste_sugerido="Integração",
    )

    meta = _resolver_meta(
        analise,
        {
            "usuario_senha": "usuário editado",
            "tipo_demanda": "Nova funcionalidade",
            "tipo_teste": "Segurança",
        },
    )

    assert meta["usuario_senha"] == "usuário editado"
    assert meta["tipo_demanda"] == "Nova funcionalidade"
    assert meta["tipo_teste"] == "Segurança"


def test_meta_vazia_retorna_valores_da_analise():
    analise = AnaliseHU(
        usuario_senha="usuário da HU",
        tipo_demanda="Melhoria",
        tipo_teste_sugerido="Integração",
    )

    meta = _resolver_meta(
        analise,
        {"usuario_senha": "  ", "tipo_demanda": "", "tipo_teste": ""},
    )

    assert meta["usuario_senha"] == "usuário da HU"
    assert meta["tipo_demanda"] == "Melhoria"
    assert meta["tipo_teste"] == "Integração"


def test_meta_e_analise_vazias_usam_padroes():
    meta = _resolver_meta(AnaliseHU(usuario_senha="", tipo_demanda="", tipo_teste_sugerido=""), {})

    assert meta["usuario_senha"] == "(a preencher)"
    assert meta["tipo_demanda"] == "Nova funcionalidade"
    assert meta["tipo_teste"] == "Funcional"


def test_regenerate_aplica_meta_nos_dois_formatos():
    analise = AnaliseHU(
        identificacao_alm="TST-123",
        usuario_senha="credencial da HU",
        tipo_demanda="Melhoria",
        tipo_teste_sugerido="Integração",
    )
    response = regenerate(
        RegenerateInput(
            analise=analise,
            hu_original="História de usuário de teste",
            meta={
                "usuario_senha": "credencial editada",
                "tipo_demanda": "Nova funcionalidade",
                "tipo_teste": "Segurança",
            },
        )
    )

    assert "credencial editada" in response.jira_wiki
    assert "credencial editada" in response.dokuwiki
    assert "Segurança" in response.jira_wiki
    assert "Segurança" in response.dokuwiki
    assert "(/) Nova funcionalidade" in response.jira_wiki
    assert "Nova funcionalidade" in response.dokuwiki
