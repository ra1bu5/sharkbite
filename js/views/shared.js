/* ============================================================
   views/shared.js — Componentes de UI reutilizados
   Depende de: config.js, state.js, helpers.js
   ============================================================ */

/* ============================================================
   APARÊNCIA DO CARTÃO
   barra lateral = tipo; fundo = status
============================================================ */
function cardCss(ev){
    const t = getTipo(ev.tipo);
    const s = getStatus(ev.status);
    const bg  = s ? statusBg(s.cor) : 'var(--bg-panel-alt)';
    const txt = s ? rgbToHex(mix(hexToRgb(s.cor || '#888'), { r: 0, g: 0, b: 0 }, .55)) : 'var(--text-heading)';
    return `background:${bg};border-left-color:${t.cor || '#888'};color:${txt};`;
}

/* ============================================================
   ÍCONE DE PLANEJAMENTO
   estrela = planejada; fogo = não planejada
============================================================ */
function iconePlanejamento(ev){
    const tit = ev.planejado ? 'Planejada' : 'Não planejada';
    return `<span class="plan-icon" title="${tit}" role="img" aria-label="${tit}">${ev.planejado ? '⭐' : '🔥'}</span>`;
}

/* Etiquetas quebram linha em uma coluna própria; o ícone tem a sua,
   por isso um nunca fica sobre o outro */
function montarChipHeader(ev, parts){
    return `<div class="chip-header"><div class="chip-tags">${parts.join('')}</div>${iconePlanejamento(ev)}</div>`;
}

/* ============================================================
   CABEÇALHO DO CHIP (bolinhas - view Mês)
============================================================ */
function renderChipHeaderPontos(ev, isContinuation){
    const dot = (cor, tit) =>
        `<span class="dot-badge" style="background:${escapeHtml(cor)}" title="${escapeHtml(tit)}"></span>`;

    const parts = [];
    if(isContinuation) parts.push('<span class="continuation-mark" title="Continuação">↳</span>');
    if(ev.area)        parts.push(dot(getAreaCor(ev.area), 'Área: ' + ev.area));
    if(ev.responsavel) parts.push(dot(getRespCor(ev.responsavel), 'Responsável: ' + ev.responsavel));

    const cx = getComplexidade(ev.complexidade);
    if(cx) parts.push(dot(cx.cor, 'Complexidade: ' + cx.label));

    const pr = getPrioridade(ev.prioridade);
    if(pr) parts.push(dot(pr.cor, 'Prioridade: ' + pr.label));

    return montarChipHeader(ev, parts);
}

/* ============================================================
   CABEÇALHO DO CHIP (nomes - demais views)
============================================================ */
function renderChipHeaderNomes(ev, isContinuation){
    const parts = [];
    if(isContinuation) parts.push('<span class="continuation-mark" title="Continuação">↳</span>');

    if(ev.area){
        parts.push(`<span class="badge badge-area" style="${badgeStyle(getAreaCor(ev.area))}" title="Área: ${escapeHtml(ev.area)}">A: ${escapeHtml(ev.area)}</span>`);
    }
    if(ev.responsavel){
        parts.push(`<span class="badge badge-resp" style="${badgeStyle(getRespCor(ev.responsavel))}" title="Responsável: ${escapeHtml(ev.responsavel)}">@${escapeHtml(ev.responsavel)}</span>`);
    }
    const cx = getComplexidade(ev.complexidade);
    if(cx){
        parts.push(`<span class="badge badge-cx" style="${badgeStyle(cx.cor)}" title="Complexidade: ${cx.label}">C: ${cx.label}</span>`);
    }
    const pr = getPrioridade(ev.prioridade);
    if(pr){
        parts.push(`<span class="badge badge-pr" style="${badgeStyle(pr.cor)}" title="Prioridade: ${pr.label}">P: ${pr.label}</span>`);
    }
    return montarChipHeader(ev, parts);
}

/* Escolhe entre pontos (Mês) e nomes (demais) */
function renderChipHeader(ev, isContinuation){
    return view === 'mes'
        ? renderChipHeaderPontos(ev, isContinuation)
        : renderChipHeaderNomes(ev, isContinuation);
}

/* ============================================================
   CHIP DE EVENTO (compacto / expandido)
============================================================ */
function renderChip(ev, position, dayKey, expandido){
    const t = getTipo(ev.tipo);
    const isMulti = ev.dataInicio !== ev.dataFim;
    const isCont  = isMulti && position !== 'start' && position !== 'single';
    const header  = renderChipHeader(ev, isCont);

    const periodo = (expandido && isMulti)
        ? `<div style="font-size:13px;opacity:.75;margin-top:3px;font-style:italic;">${fmtBR(ev.dataInicio)} → ${fmtBR(ev.dataFim)}</div>`
        : '';
    const desc = (expandido && ev.descricao)
        ? `<div style="font-size:14px;opacity:.85;margin-top:3px;">${descHtml(ev)}</div>`
        : '';
    const tipoLabel = expandido
        ? `<div style="font-size:11px;font-weight:700;text-transform:uppercase;opacity:.7;margin-top:3px;">${escapeHtml(t.label)}</div>`
        : '';

    const statusLabel = ev.status ? (getStatus(ev.status) ? getStatus(ev.status).label : ev.status) : '';
    const tooltip = [
        statusLabel ? 'Status: ' + statusLabel : '',
        ev.responsavel ? 'Resp: ' + ev.responsavel : '',
        ev.area ? 'Área: ' + ev.area : '',
        getPrioridade(ev.prioridade) ? 'Prioridade: ' + getPrioridade(ev.prioridade).label : '',
        ev.planejado ? 'Planejada' : 'Não planejada',
        ev.titulo,
        isMulti ? `${fmtBR(ev.dataInicio)} → ${fmtBR(ev.dataFim)}` : '',
        ev.descricao || ''
    ].filter(Boolean).join(' • ');

    /* Modo expandido (view Lista) com ações */
    if(expandido){
        return `<div class="event-chip event-chip-expandido" style="${cardCss(ev)}" draggable="true"
                     data-event-id="${ev.id}" data-day="${dayKey}"
                     title="${escapeHtml(tooltip)}"
                     ondragstart="onChipDragStart(event, ${ev.id}, '${dayKey}')"
                     ondragend="onChipDragEnd(event)"
                     onclick="abrirFormEvento(${ev.id})">
                    <div class="chip-expandido-body">
                        ${header}
                        <span class="chip-title">${escapeHtml(ev.titulo)}</span>
                        ${periodo}${desc}${tipoLabel}
                    </div>
                    <div class="chip-actions">
                        <button class="btn-mini edit" onclick="event.stopPropagation(); abrirFormEvento(${ev.id})" title="Editar">${ic('edit',14)}</button>
                        <button class="btn-mini dup"  onclick="event.stopPropagation(); duplicarEvento(${ev.id})" title="Duplicar">${ic('copy',14)}</button>
                        <button class="btn-mini del"  onclick="event.stopPropagation(); excluirEvento(${ev.id})" title="Excluir">${ic('x',14)}</button>
                    </div>
                </div>`;
    }

    /* Fora do Mês, o cartão usa o formato em duas colunas */
    const corpo = view === 'mes'
        ? `${header}<span class="chip-title">${escapeHtml(ev.titulo)}</span>`
        : renderCartao(ev);

    /* Modo compacto (Mês / Semana) — clique abre o form */
    return `<div class="event-chip" style="${cardCss(ev)}" draggable="true"
                 data-event-id="${ev.id}" data-day="${dayKey}"
                 title="${escapeHtml(tooltip)}"
                 ondragstart="onChipDragStart(event, ${ev.id}, '${dayKey}')"
                 ondragend="onChipDragEnd(event)"
                 onclick="event.stopPropagation(); abrirFormEvento(${ev.id})">
                ${corpo}
            </div>`;
}

/* ============================================================
   RESUMO DO CHECKLIST (contador + mini-barra)
============================================================ */
function checklistResumo(ev){
    const itens = Array.isArray(ev.checklist) ? ev.checklist : [];
    if(!itens.length) return '';

    const concluidos = itens.filter(i => i.concluido).length;
    const pct = Math.round((concluidos / itens.length) * 100);

    return `<div class="checklist-summary" title="Checklist: ${concluidos} de ${itens.length} concluídos">${ic('check', 13)}<span>${concluidos}/${itens.length}</span><span class="mini-bar"><span style="width:${pct}%"></span></span></div>`;
}

/* ============================================================
   LEGENDA INFERIOR (tipos + status)
============================================================ */
function renderLegend(){
    const l = document.getElementById('legend');
    if(!l) return;

    const tipos  = (data.config.tipos  || []).map(t => `<div class="item"><span class="lg-bar" style="background:${escapeHtml(t.cor)}"></span>${escapeHtml(t.label)}</div>`).join('');
    const status = (data.config.status || []).map(s => `<div class="item"><span class="lg-sw" style="background:${statusBg(s.cor)}"></span>${escapeHtml(s.label)}</div>`).join('');

    l.innerHTML =
        (tipos  ? '<span class="lg-t">Tipo</span>'   + tipos  : '') +
        (status ? '<div class="sep"></div><span class="lg-t">Status</span>' + status : '');
}
/* ============================================================
   BARRAS DE PERÍODO (Semana e Mês)
   No celular as duas visões mantêm um cartão por dia
============================================================ */
const MQ_CELULAR = window.matchMedia('(max-width: 700px)');
function usaBarras(){ return !MQ_CELULAR.matches; }
if(MQ_CELULAR.addEventListener){
    MQ_CELULAR.addEventListener('change', () => {
        if(authUser && (view === 'semana' || view === 'mes')) render();
    });
}

function ehPeriodo(ev){ return !!ev.dataFim && ev.dataFim > ev.dataInicio; }

/* Distribui os períodos em linhas, sem sobreposição.
   dias = datas seguidas exibidas na mesma fileira */
function layoutBarras(dias){
    const barras = data.eventos
        .filter(ev => ev.dataInicio && ehPeriodo(ev) && passaFiltro(ev))
        .map(ev => {
            const cols = [];
            dias.forEach((d, i) => { if(ev.dataInicio <= d && d <= ev.dataFim) cols.push(i); });
            if(!cols.length) return null;
            const ini = cols[0], fim = cols[cols.length - 1];
            return { ev, ini, fim, antes: ev.dataInicio < dias[ini], depois: ev.dataFim > dias[fim] };
        })
        .filter(Boolean)
        .sort((a, b) => a.ini - b.ini || b.fim - a.fim
                     || (a.ev.ordem || 0) - (b.ev.ordem || 0) || a.ev.id - b.ev.id);

    const ocupadoAte = [];
    barras.forEach(b => {
        let linha = ocupadoAte.findIndex(fim => fim < b.ini);
        if(linha < 0) linha = ocupadoAte.length;
        ocupadoAte[linha] = b.fim;
        b.linha = linha;
    });
    return barras;
}

function renderBarra(b, estilo){
    const ev = b.ev;
    const tit = `${ev.titulo} • ${fmtBR(ev.dataInicio)} → ${fmtBR(ev.dataFim)}`;
    const cartao = view !== 'mes';
    const corpo = cartao
        ? renderCartao(ev, { antes: b.antes, depois: b.depois })
        : `${renderChipHeader(ev, false)}<span class="chip-title">${escapeHtml(ev.titulo)}</span>`;
    return `<div class="event-chip span-bar ${cartao ? 'com-cartao' : ''} ${b.antes ? 'cont-antes' : ''} ${b.depois ? 'cont-depois' : ''}"
                 style="${cardCss(ev)}${estilo}" draggable="true" data-event-id="${ev.id}"
                 title="${escapeHtml(tit)}"
                 ondragstart="onBarDragStart(event, ${ev.id})"
                 ondragend="onChipDragEnd(event)"
                 ondragover="onBarDragOver(event)"
                 ondrop="onBarDrop(event)"
                 onclick="event.stopPropagation(); abrirFormEvento(${ev.id})">
                ${corpo}
            </div>`;
}

/* Descobre o dia sob o ponteiro (a barra cobre vários) */
function diaSobPonteiro(e){
    const area = e.currentTarget.closest('.week-grid, tr');
    if(!area) return null;
    return Array.from(area.querySelectorAll('.span-list, td[data-day]')).find(el => {
        const r = el.getBoundingClientRect();
        return e.clientX >= r.left && e.clientX <= r.right;
    }) || null;
}

function onBarDragStart(e, id){
    const dia = diaSobPonteiro(e);
    onChipDragStart(e, id, dia ? dia.dataset.day : null);
}

function onBarDragOver(e){
    const dia = diaSobPonteiro(e);
    if(!dia) return;
    document.querySelectorAll('.drop-target').forEach(el => el.classList.remove('drop-target'));
    onDayDragOver(e, dia);
}

function onBarDrop(e){
    const dia = diaSobPonteiro(e);
    if(dia) onDayDrop(e, dia);
}

/* ============================================================
   CARTÃO EM DUAS COLUNAS
   esquerda: título, datas e planejamento
   direita:  área, responsável, complexidade, prioridade, status
============================================================ */
function renderCartao(ev, opc){
    opc = opc || {};
    const fmt = k => k.split('-').reverse().join('/');

    let datas = '';
    if(ev.dataInicio){
        datas = fmt(ev.dataInicio);
        if(ehPeriodo(ev)) datas += ' – ' + fmt(ev.dataFim);
        if(opc.antes)  datas = '◂ ' + datas;
        if(opc.depois) datas += ' ▸';
    }

    const item = (cor, texto) =>
        `<span class="badge" style="${badgeStyle(cor)}">${escapeHtml(texto)}</span>`;
    const cx = getComplexidade(ev.complexidade);
    const pr = getPrioridade(ev.prioridade);
    const st = getStatus(ev.status);

    const campos = [
        ev.area        ? item(getAreaCor(ev.area), 'A: ' + ev.area) : '',
        ev.responsavel ? item(getRespCor(ev.responsavel), '@' + ev.responsavel) : '',
        cx ? item(cx.cor, 'C: ' + cx.label) : '',
        pr ? item(pr.cor, 'P: ' + pr.label) : '',
        st ? item(st.cor, st.label) : ''
    ].join('');

    return `<div class="cartao"><div class="ct-grade">
        <div class="ct-titulo">${escapeHtml(ev.titulo)}</div>
        <div class="ct-info">
            ${datas ? `<div class="ct-data">${datas}</div>` : ''}
            ${opc.extra || ''}
        </div>
        <div class="ct-plan">${ev.planejado ? '⭐ Planejado' : '🔥 Não planejado'}</div>
        <div class="ct-campos">${campos}</div>
    </div></div>`;
}
