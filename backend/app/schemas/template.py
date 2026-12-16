from datetime import datetime
from pydantic import BaseModel, Field


class TemplateInput(BaseModel):
    nome: str = Field(min_length=1, max_length=160)
    descricao: str = Field(default="", max_length=500)
    texto_base_hu: str = Field(min_length=1)


class TemplateResponse(TemplateInput):
    id: int
    criado_em: datetime
    atualizado_em: datetime

    model_config = {"from_attributes": True}
