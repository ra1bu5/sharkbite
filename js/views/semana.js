/* ============================================================
   views/semana.js — View Semana
   Depende de: config.js, state.js, helpers.js, views/shared.js, menus.js
   ============================================================ */

function renderSemana(){
    const ini = new Date(currentDate);
    ini.setDate(currentDate.getDate() - currentDate.getDay());

    const hojeKey = dateKeyFromDate(new Date());
    const mapa    = construirMapa();
    const util    = semanaUtil();

    if(usaBarras()) return renderSemanaBarras(ini, mapa, util, hojeKey);

    let html = `<div class="week-grid" style="grid-template-columns:repeat(${util ? 5 : 7}, minmax(0, 1fr))">`;

    for(let i = 0; i < 7; i++){
        if(util && (i === 0 || i === 6)) continue;

        const d = new Date(ini);
        d.setDate(ini.getDate() + i);

        const key = dateKeyFromDate(d);
        const evs = mapa[key] || [];
        const hj  = key === hojeKey;
        const wknd = (i === 0 || i === 6);

        html += `<div class="week-col ${wknd ? 'weekend' : ''}" data-day="${key}"
                      ondragover="onDayDragOver(event, this)"
                      ondragleave="onDayDragLeave(event, this)"
                      ondrop="onDayDrop(event, this)">`;

        html += `<div class="week-col-header ${hj ? 'hoje' : ''}">
                    <span style="font-size:9px;text-transform:uppercase;letter-spacing:1px;">${DIAS_SEMANA_CURTO[i]}</span>
                    <span class="wk-day">${d.getDate()}</span>
                    <button class="wk-add" title="Novo evento em ${d.getDate()}/${d.getMonth() + 1}"
                            onclick="event.stopPropagation(); novoEventoNoDia('${key}')">${ic('plus', 12)}</button>
                </div>`;

        evs.forEach(({ ev, position }) => {
            html += renderChip(ev, position, key);
        });

        html += '</div>';
    }

    html += '</div>';
    return html;
}

/* Semana com os períodos em barras contínuas */
function renderSemanaBarras(ini, mapa, util, hojeKey){
    const dias = [];
    for(let i = 0; i < 7; i++){
        if(util && (i === 0 || i === 6)) continue;
        const d = new Date(ini);
        d.setDate(ini.getDate() + i);
        dias.push({ d, i, key: dateKeyFromDate(d) });
    }

    const barras = layoutBarras(dias.map(x => x.key));
    const linhas = barras.reduce((n, b) => Math.max(n, b.linha + 1), 0);

    let html = `<div class="week-grid week-spans" style="grid-template-columns:repeat(${dias.length}, minmax(0, 1fr));
                     grid-template-rows:auto ${'auto '.repeat(linhas)}1fr">`;

    dias.forEach(({ d, i, key }, c) => {
        const col = `grid-column:${c + 1};`;

        html += `<div class="week-col span-col ${i === 0 || i === 6 ? 'weekend' : ''}" style="${col}grid-row:1 / -1"
                      ondragover="onBarDragOver(event)" ondrop="onBarDrop(event)"></div>`;

        html += `<div class="week-col-header ${key === hojeKey ? 'hoje' : ''}" style="${col}grid-row:1"
                      ondragover="onBarDragOver(event)" ondrop="onBarDrop(event)">
                    <span style="font-size:9px;text-transform:uppercase;letter-spacing:1px;">${DIAS_SEMANA_CURTO[i]}</span>
                    <span class="wk-day">${d.getDate()}</span>
                    <button class="wk-add" title="Novo evento em ${d.getDate()}/${d.getMonth() + 1}"
                            onclick="event.stopPropagation(); novoEventoNoDia('${key}')">${ic('plus', 12)}</button>
                </div>`;

        html += `<div class="span-list" data-day="${key}" style="${col}grid-row:${linhas + 2}"
                      ondragover="onDayDragOver(event, this)"
                      ondragleave="onDayDragLeave(event, this)"
                      ondrop="onDayDrop(event, this)">
                    ${(mapa[key] || []).filter(x => !ehPeriodo(x.ev))
                        .map(x => renderChip(x.ev, x.position, key)).join('')}
                </div>`;
    });

    barras.forEach(b => {
        html += renderBarra(b, `grid-column:${b.ini + 1} / ${b.fim + 2};grid-row:${b.linha + 2};`);
    });

    return html + '</div>';
}
