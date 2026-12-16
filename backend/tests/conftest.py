import os

# A importação das rotas instancia o provider; a chave dummy evita depender
# de uma credencial real nos testes unitários (nenhuma chamada externa é feita).
os.environ.setdefault("GROQ_API_KEY", "pytest-dummy-key")
