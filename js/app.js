// ---------- Utilidades ----------
function el(id) {
  return document.getElementById(id);
}

function mostrarAviso(mensagem, tipo) {
  const aviso = el("aviso");
  aviso.textContent = mensagem;
  aviso.className = "aviso visivel" + (tipo === "erro" ? " erro" : "");
  clearTimeout(mostrarAviso.timer);
  mostrarAviso.timer = setTimeout(() => aviso.classList.remove("visivel"), 3500);
}

function formatarData(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

// Impede que um texto digitado pelo usuário seja interpretado como HTML.
function escapar(texto) {
  const div = document.createElement("div");
  div.textContent = texto ?? "";
  return div.innerHTML;
}

const NOMES_STATUS = {
  aberto: "Aberto",
  em_andamento: "Em andamento",
  resolvido: "Resolvido",
  fechado: "Fechado",
};

// ---------- Navegação (SPA) ----------
const carregadores = {
  dashboard: carregarDashboard,
  chamados: carregarChamados,
  "novo-chamado": carregarNovoChamado,
  clientes: carregarClientes,
};

function abrirTela(nome) {
  document.querySelectorAll(".tela").forEach((tela) => tela.classList.remove("ativa"));
  document.querySelectorAll(".menu-item").forEach((botao) => {
    botao.classList.toggle("ativo", botao.dataset.tela === nome);
  });
  el("tela-" + nome).classList.add("ativa");
  carregadores[nome]();
}

document.querySelectorAll(".menu-item").forEach((botao) => {
  botao.addEventListener("click", () => abrirTela(botao.dataset.tela));
});

// ---------- Card de chamado (usado no Dashboard e na tela Chamados) ----------
function cardChamado(chamado, comAcoes) {
  const opcoesStatus = Object.keys(NOMES_STATUS)
    .map((s) => `<option value="${s}" ${s === chamado.status ? "selected" : ""}>${NOMES_STATUS[s]}</option>`)
    .join("");

  const seletorStatus = chamado.status === "fechado"
    ? ""
    : `<select data-acao="status" data-id="${chamado.id}">${opcoesStatus}</select>`;

  const acoes = comAcoes
    ? `<div class="acoes">
         ${seletorStatus}
         <button class="botao perigo pequeno" data-acao="excluir" data-id="${chamado.id}">Excluir</button>
       </div>`
    : "";

  return `
    <article class="card status-${chamado.status}">
      <div class="selos">
        <span class="selo prioridade-${chamado.prioridade}">${chamado.prioridade}</span>
        <span class="selo">${NOMES_STATUS[chamado.status]}</span>
        ${chamado.atrasado ? '<span class="selo atrasado">Atrasado</span>' : ""}
      </div>
      <h4 ${comAcoes ? `data-acao="detalhe" data-id="${chamado.id}"` : ""}>#${chamado.id} · ${escapar(chamado.titulo)}</h4>
      <p class="meta">${escapar(chamado.cliente_nome)} · ${escapar(chamado.categoria_nome)}</p>
      <p class="meta">Prazo SLA: ${formatarData(chamado.prazo_sla)}</p>
      ${acoes}
    </article>`;
}

// ---------- Tela: Dashboard ----------
function cartaoIndicador(rotulo, numero, perigo) {
  return `
    <div class="indicador-card ${perigo ? "perigo" : ""}">
      <div class="numero">${numero}</div>
      <div class="rotulo">${rotulo}</div>
    </div>`;
}

async function carregarDashboard() {
  try {
    const resumo = await api.resumo();
    el("indicadores").innerHTML =
      cartaoIndicador("Total de chamados", resumo.total) +
      cartaoIndicador("Em aberto", resumo.abertos) +
      cartaoIndicador("Atrasados", resumo.atrasados, true) +
      cartaoIndicador("Resolvidos", resumo.por_status.resolvido) +
      cartaoIndicador("Fechados", resumo.por_status.fechado);

    const atrasados = await api.atrasados();
    el("lista-atrasados").innerHTML = atrasados.length
      ? atrasados.map((c) => cardChamado(c, false)).join("")
      : '<p class="vazio">Nenhum chamado atrasado.</p>';
  } catch (erro) {
    mostrarAviso(erro.message, "erro");
  }
}

// ---------- Tela: Chamados ----------
async function carregarChamados() {
  try {
    const chamados = await api.listarChamados(el("filtro-status").value);
    el("lista-chamados").innerHTML = chamados.length
      ? chamados.map((c) => cardChamado(c, true)).join("")
      : '<p class="vazio">Nenhum chamado encontrado.</p>';
  } catch (erro) {
    mostrarAviso(erro.message, "erro");
  }
}

async function mostrarDetalhe(id) {
  try {
    const c = await api.detalharChamado(id);
    const painel = el("detalhe-chamado");
    painel.innerHTML = `
      <div class="cabecalho">
        <h4>#${c.id} · ${escapar(c.titulo)}</h4>
        <button class="botao secundario pequeno" data-acao="fechar-detalhe">Fechar</button>
      </div>
      <dl>
        <dt>Descrição</dt><dd>${escapar(c.descricao) || "—"}</dd>
        <dt>Cliente</dt><dd>${escapar(c.cliente_nome)}</dd>
        <dt>Categoria</dt><dd>${escapar(c.categoria_nome)}</dd>
        <dt>Prioridade</dt><dd>${c.prioridade}</dd>
        <dt>Status</dt><dd>${NOMES_STATUS[c.status]}${c.atrasado ? " (atrasado)" : ""}</dd>
        <dt>Aberto em</dt><dd>${formatarData(c.aberto_em)}</dd>
        <dt>Prazo SLA</dt><dd>${formatarData(c.prazo_sla)}</dd>
        <dt>Encerrado em</dt><dd>${formatarData(c.fechado_em)}</dd>
      </dl>`;
    painel.classList.add("visivel");
    painel.scrollIntoView({ behavior: "smooth" });
  } catch (erro) {
    mostrarAviso(erro.message, "erro");
  }
}

el("filtro-status").addEventListener("change", carregarChamados);

// Cliques nos cards: abrir detalhe, fechar detalhe, excluir.
el("tela-chamados").addEventListener("click", async (evento) => {
  const alvo = evento.target.closest("[data-acao]");
  if (!alvo) return;
  const id = alvo.dataset.id;

  if (alvo.dataset.acao === "detalhe") {
    mostrarDetalhe(id);
  }

  if (alvo.dataset.acao === "fechar-detalhe") {
    el("detalhe-chamado").classList.remove("visivel");
  }

  if (alvo.dataset.acao === "excluir") {
    if (!confirm(`Excluir o chamado #${id}?`)) return;
    try {
      await api.excluirChamado(id);
      mostrarAviso(`Chamado #${id} excluído.`);
      el("detalhe-chamado").classList.remove("visivel");
      carregarChamados();
    } catch (erro) {
      mostrarAviso(erro.message, "erro");
    }
  }
});

// Troca de status pelo seletor do card.
el("lista-chamados").addEventListener("change", async (evento) => {
  const alvo = evento.target;
  if (alvo.dataset.acao !== "status") return;
  try {
    await api.mudarStatus(alvo.dataset.id, alvo.value);
    mostrarAviso(`Status do chamado #${alvo.dataset.id} atualizado.`);
  } catch (erro) {
    mostrarAviso(erro.message, "erro");
  }
  carregarChamados();
});

// ---------- Tela: Novo Chamado ----------
function opcoes(lista) {
  return '<option value="">Selecione...</option>' +
    lista.map((item) => `<option value="${item.id}">${escapar(item.nome)}</option>`).join("");
}

async function carregarNovoChamado() {
  try {
    el("select-cliente").innerHTML = opcoes(await api.listarClientes("ativo"));
    el("select-categoria").innerHTML = opcoes(await api.listarCategorias());
  } catch (erro) {
    mostrarAviso(erro.message, "erro");
  }
}

el("form-chamado").addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const form = evento.target;
  const dados = Object.fromEntries(new FormData(form));
  dados.cliente_id = Number(dados.cliente_id);
  dados.categoria_id = Number(dados.categoria_id);

  try {
    const chamado = await api.criarChamado(dados);
    mostrarAviso(`Chamado #${chamado.id} aberto. Prazo SLA: ${formatarData(chamado.prazo_sla)}`);
    form.reset();
    abrirTela("chamados");
  } catch (erro) {
    mostrarAviso(erro.message, "erro");
  }
});

// ---------- Tela: Clientes ----------
function cardCliente(cliente) {
  const ativo = cliente.contrato === "ativo";
  return `
    <article class="card contrato-${cliente.contrato}">
      <div class="selos">
        <span class="selo contrato-${cliente.contrato}">Contrato ${cliente.contrato}</span>
      </div>
      <h4>${escapar(cliente.nome)}</h4>
      <p class="meta">${escapar(cliente.email) || "sem e-mail"} · ${escapar(cliente.telefone) || "sem telefone"}</p>
      <div class="acoes">
        <button class="botao pequeno ${ativo ? "perigo" : ""}" data-acao="contrato"
                data-id="${cliente.id}" data-novo="${ativo ? "inativo" : "ativo"}">
          ${ativo ? "Inativar contrato" : "Ativar contrato"}
        </button>
      </div>
    </article>`;
}

async function carregarClientes() {
  try {
    const clientes = await api.listarClientes();
    el("lista-clientes").innerHTML = clientes.length
      ? clientes.map(cardCliente).join("")
      : '<p class="vazio">Nenhum cliente cadastrado.</p>';
  } catch (erro) {
    mostrarAviso(erro.message, "erro");
  }
}

el("form-cliente").addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const form = evento.target;
  try {
    const cliente = await api.criarCliente(Object.fromEntries(new FormData(form)));
    mostrarAviso(`Cliente ${cliente.nome} cadastrado.`);
    form.reset();
    carregarClientes();
  } catch (erro) {
    mostrarAviso(erro.message, "erro");
  }
});

el("lista-clientes").addEventListener("click", async (evento) => {
  const alvo = evento.target.closest('[data-acao="contrato"]');
  if (!alvo) return;
  try {
    const cliente = await api.alterarContrato(alvo.dataset.id, alvo.dataset.novo);
    mostrarAviso(`Contrato de ${cliente.nome} agora está ${cliente.contrato}.`);
    carregarClientes();
  } catch (erro) {
    mostrarAviso(erro.message, "erro");
  }
});

// ---------- Início ----------
abrirTela("dashboard");