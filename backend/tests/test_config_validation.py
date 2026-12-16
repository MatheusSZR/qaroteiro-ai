import pytest
from pydantic import ValidationError

from app.schemas.roteiro import ConfiguracaoUpdate


@pytest.mark.parametrize("temperatura", [-0.01, 1.01])
def test_temperatura_fora_do_intervalo_e_rejeitada(temperatura):
    with pytest.raises(ValidationError):
        ConfiguracaoUpdate(temperatura=temperatura)


@pytest.mark.parametrize("max_tokens", [0, -1])
def test_max_tokens_deve_ser_maior_que_zero(max_tokens):
    with pytest.raises(ValidationError):
        ConfiguracaoUpdate(max_tokens=max_tokens)


def test_configuracao_aceita_limites_validos():
    config = ConfiguracaoUpdate(temperatura=0, max_tokens=1)
    assert config.temperatura == 0
    assert config.max_tokens == 1
