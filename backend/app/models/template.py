from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime
from app.core.database import Base


class TemplateRoteiro(Base):
    __tablename__ = "templates_roteiro"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(160), nullable=False)
    descricao = Column(String(500), default="")
    texto_base_hu = Column(Text, nullable=False)
    criado_em = Column(DateTime, default=datetime.utcnow)
    atualizado_em = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
