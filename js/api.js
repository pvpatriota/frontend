// Camada de acesso à API + indicador de chamadas no rodapé.
const API_URL = "http://127.0.0.1:5000";
const historicoChamadas = [];

function registrarChamada(metodo, rota, status, sucesso) {
  historicoChamadas.unshift({ texto: `${metodo} ${rota} → ${status}`, sucesso });
  historicoChamadas.length = Math.min(historicoChamadas.length, 3);

  document.getElementById("historico-api").innerHTML = historicoChamadas
    .map((chamada, i) => {
      const classes = [chamada.sucesso ? "sucesso" : "erro", i === 0 ? "recente" : ""].join(" ");
      return `<code class="${classes}">${chamada.texto}</code>`;
    })
    .join("");

  console.log("[API]", metodo, rota, status);
}

async function chamarApi(metodo, rota, corpo) {
  const opcoes = { method: metodo, headers: {} };
  if (corpo !== undefined) {
    opcoes.headers["Content-Type"] = "application/json";
    opcoes.body = JSON.stringify(corpo);
  }

  let resposta;
  try {
    resposta = await fetch(API_URL + rota, opcoes);
  } catch (erro) {
    registrarChamada(metodo, rota, "sem conexão", false);
    throw new Error("Não foi possível conectar à API. Verifique se ela está rodando (python app.py).");
  }

  registrarChamada(metodo, rota, resposta.status, resposta.ok);
  const dados = await resposta.json();
  if (!resposta.ok) {
    throw new Error(dados.erro || `Erro ${resposta.status}`);
  }
  return dados;
}

// Uma função por rota da API: as telas nunca chamam fetch diretamente.
const api = {
  resumo: () => chamarApi("GET", "/dashboard/resumo"),
  atrasados: () => chamarApi("GET", "/chamados/atrasados"),
  listarChamados: (status) => chamarApi("GET", "/chamados" + (status ? `?status=${status}` : "")),
  detalharChamado: (id) => chamarApi("GET", `/chamados/${id}`),
  criarChamado: (dados) => chamarApi("POST", "/chamados", dados),
  mudarStatus: (id, status) => chamarApi("PATCH", `/chamados/${id}/status`, { status }),
  excluirChamado: (id) => chamarApi("DELETE", `/chamados/${id}`),
  listarClientes: (contrato) => chamarApi("GET", "/clientes" + (contrato ? `?contrato=${contrato}` : "")),
  criarCliente: (dados) => chamarApi("POST", "/clientes", dados),
  alterarContrato: (id, contrato) => chamarApi("PATCH", `/clientes/${id}/contrato`, { contrato }),
  listarCategorias: () => chamarApi("GET", "/categorias"),
};