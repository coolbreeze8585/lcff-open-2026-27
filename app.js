
/**
 * LCFF OPEN 2026-27
 * Aplicació pública de consulta
 */

const API_URL =
  "https://script.google.com/macros/s/AKfycbxXDmZjb8LDNYyxpv-cwKEH36T7DGY29Hk-_iALvateg-jyWL1XGdXLweRMjrFW4J4/exec";

// Dades carregades de Google Sheets
const dadesApp = {
  jornades: [],
  seus: [],
  partits: [],
  equips: [],
  classificacio: []
};


/**
 * Consulta una taula de l'API.
 */
async function consultarAPI(taula) {
  const url =
    API_URL + "?taula=" + encodeURIComponent(taula);

  const resposta = await fetch(url);

  if (!resposta.ok) {
    throw new Error(
      "Error HTTP " + resposta.status
    );
  }

  const resultat = await resposta.json();

  if (!Array.isArray(resultat.dades)) {
    throw new Error("Resposta de l'API no vàlida");
  }

  return resultat.dades;
}


/**
 * Converteix una data YYYY-MM-DD a format català.
 * Evitem problemes de zona horària.
 */
function formatData(dataISO) {
  if (!dataISO) return "Data pendent";

  const parts = dataISO.split("-");

  if (parts.length !== 3) {
    return dataISO;
  }

  const [any, mes, dia] = parts.map(Number);
  const data = new Date(any, mes - 1, dia);

  return new Intl.DateTimeFormat("ca-ES", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(data);
}


/**
 * Mostra la llista de jornades.
 */
function mostrarJornades() {
  const contenidor =
    document.getElementById("contingut");

  if (!contenidor) return;

  contenidor.replaceChildren();

  const titol = document.createElement("h2");
  titol.textContent = "Jornades";
  contenidor.appendChild(titol);

  if (dadesApp.jornades.length === 0) {
    const avis = document.createElement("p");
    avis.className = "estat";
    avis.textContent = "Encara no hi ha jornades.";
    contenidor.appendChild(avis);
    return;
  }

  const jornadesOrdenades =
    [...dadesApp.jornades].sort(
      (a, b) => Number(a.Numero) - Number(b.Numero)
    );

  jornadesOrdenades.forEach(jornada => {
    const targeta = document.createElement("button");
    targeta.type = "button";
    targeta.className = "card";

    targeta.addEventListener("click", () => {
      mostrarSeus(jornada.JornadaID);
    });

    const fila = document.createElement("div");
    fila.className = "card-fila";

    const informacio = document.createElement("div");

    const nom = document.createElement("h3");
    nom.textContent = jornada.Nom;

    const dates = document.createElement("p");

    if (jornada.DataInici === jornada.DataFi) {
      dates.textContent =
        formatData(jornada.DataInici);
    } else {
      dates.textContent =
        formatData(jornada.DataInici) +
        " — " +
        formatData(jornada.DataFi);
    }

    informacio.appendChild(nom);
    informacio.appendChild(dates);

    const fletxa = document.createElement("span");
    fletxa.className = "card-fletxa";
    fletxa.textContent = "›";

    fila.appendChild(informacio);
    fila.appendChild(fletxa);
    targeta.appendChild(fila);

    contenidor.appendChild(targeta);
  });
}


/**
 * Mostra un missatge d'estat.
 */
function mostrarEstat(missatge, esError = false) {
  const contenidor =
    document.getElementById("contingut");

  if (!contenidor) return;

  contenidor.replaceChildren();

  const avis = document.createElement("p");
  avis.className = esError ? "estat error" : "estat";
  avis.textContent = missatge;

  contenidor.appendChild(avis);
}


/**
 * Mostra les seus d'una jornada.
 */
function mostrarSeus(jornadaID) {
  const contenidor =
    document.getElementById("contingut");

  const jornada = dadesApp.jornades.find(
    j => j.JornadaID === jornadaID
  );

  if (!contenidor || !jornada) return;

  contenidor.replaceChildren();

  const tornar = document.createElement("button");
  tornar.type = "button";
  tornar.textContent = "← Tornar a jornades";
  tornar.className = "card";
  tornar.addEventListener("click", mostrarJornades);
  contenidor.appendChild(tornar);

  const titol = document.createElement("h2");
  titol.textContent = jornada.Nom;
  contenidor.appendChild(titol);

  const seus = dadesApp.seus
    .filter(seu => seu.JornadaID === jornadaID)
    .sort((a, b) =>
      String(a.Data).localeCompare(String(b.Data))
    );

  if (seus.length === 0) {
    const avis = document.createElement("p");
    avis.className = "estat";
    avis.textContent = "Encara no hi ha seus programades.";
    contenidor.appendChild(avis);
    return;
  }

  let dataAnterior = "";

  seus.forEach(seu => {
    if (seu.Data !== dataAnterior) {
      const data = document.createElement("h3");
      data.textContent = formatData(seu.Data);
      contenidor.appendChild(data);
      dataAnterior = seu.Data;
    }

    const targeta = document.createElement("button");
    targeta.type = "button";
    targeta.className = "card";

    targeta.addEventListener("click", () => {
      mostrarPartits(seu.SeuID);
    });

    const nom = document.createElement("h3");
    nom.textContent = seu.NomSeu;

    const camp = document.createElement("p");
    camp.textContent = seu.Camp || "Camp pendent";

    targeta.appendChild(nom);
    targeta.appendChild(camp);
    contenidor.appendChild(targeta);
  });
}


/**
 * Mostra els partits d'una seu.
 */
function mostrarPartits(seuID) {
  const contenidor =
    document.getElementById("contingut");

  const seu = dadesApp.seus.find(
    s => s.SeuID === seuID
  );

  if (!contenidor || !seu) return;

  contenidor.replaceChildren();

  const tornar = document.createElement("button");
  tornar.type = "button";
  tornar.className = "card";
  tornar.textContent = "← Tornar a les seus";

  tornar.addEventListener("click", () => {
    mostrarSeus(seu.JornadaID);
  });

  contenidor.appendChild(tornar);

  const titol = document.createElement("h2");
  titol.textContent = seu.NomSeu;
  contenidor.appendChild(titol);

  const info = document.createElement("p");
  info.className = "estat";
  info.textContent =
    formatData(seu.Data) +
    " · " +
    (seu.Camp || "Camp pendent");

  contenidor.appendChild(info);

  const partits = dadesApp.partits
    .filter(p => p.SeuID === seuID)
    .sort((a, b) =>
      String(a.Hora).localeCompare(String(b.Hora))
    );

  if (partits.length === 0) {
    const avis = document.createElement("p");
    avis.className = "estat";
    avis.textContent = "Encara no hi ha partits programats.";
    contenidor.appendChild(avis);
    return;
  }

  partits.forEach(partit => {
    const equipA = dadesApp.equips.find(
      e => e.EquipID === partit.EquipA_ID
    );

    const equipB = dadesApp.equips.find(
      e => e.EquipID === partit.EquipB_ID
    );

    const nomA =
      equipA?.NomCurt || partit.EquipA_ID;

    const nomB =
      equipB?.NomCurt || partit.EquipB_ID;

    const targeta = document.createElement("div");
    targeta.className = "card";

    const nom = document.createElement("h3");
    nom.textContent = nomA + " vs " + nomB;

    const detall = document.createElement("p");
    detall.textContent =
      (partit.Hora || "Hora pendent") +
      " · " +
      (partit.Camp || "Camp pendent");

    targeta.appendChild(nom);
    targeta.appendChild(detall);

    if (
      partit.PuntsA !== "" &&
      partit.PuntsA != null &&
      partit.PuntsB !== "" &&
      partit.PuntsB != null
    ) {
      const marcador = document.createElement("p");
      marcador.textContent =
        "Resultat: " +
        partit.PuntsA +
        " - " +
        partit.PuntsB;

      targeta.appendChild(marcador);
    }

    contenidor.appendChild(targeta);
  });
}


/**
 * Inicialitza l'aplicació.
 */
async function iniciarApp() {
  mostrarEstat("Carregant dades...");

  try {
    const [
      jornades,
      seus,
      partits,
      equips,
      classificacio
    ] = await Promise.all([
      consultarAPI("Jornades"),
      consultarAPI("Seus"),
      consultarAPI("Partits"),
      consultarAPI("Equips"),
      consultarAPI("Classificacio")
    ]);

    dadesApp.jornades = jornades;
    dadesApp.seus = seus;
    dadesApp.partits = partits;
    dadesApp.equips = equips;
    dadesApp.classificacio = classificacio;

    mostrarClassificacio();

  } catch (error) {
    console.error(error);

    mostrarEstat(
      "No s'han pogut carregar les dades.",
      true
    );
  }
}

document.addEventListener(
  "DOMContentLoaded",
  iniciarApp
);


/**
 * Mostra la classificació.
 *
 * Zones:
 * 1-6   Grup Or
 * 7-11  Grup intermedi
 * 12-16 Grup inferior
 *
 * Sense posició: cap zona assignada.
 */
function mostrarClassificacio() {
  const equips = dadesApp.classificacio;

  const files = equips.map((equip, index) => {
    const posicio = Number(equip.POS) || 0;

    let zona = "";

    if (posicio >= 1 && posicio <= 6) {
      zona = "zona-or";
    } else if (posicio >= 7 && posicio <= 11) {
      zona = "zona-intermedia";
    } else if (posicio >= 12 && posicio <= 16) {
      zona = "zona-inferior";
    }

    return `
      <tr class="${zona}" data-fila-equip="${index}">
        <td>${posicio || "–"}</td>
        <td>
          <button type="button" class="equip-classificacio classificacio-obrir-equip">
            <img
              src="./${equip.Logo}"
              alt="Escut de ${equip.NomCurt || equip.Nom}"
              class="escut-classificacio"
              loading="lazy"
            >
            <span>${equip.NomCurt || equip.Nom}</span>
          </button>
        </td>
        <td>${equip.PJ}</td>
        <td>${equip.V}</td>
        <td>${equip.E}</td>
        <td>${equip.D}</td>
        <td>${equip.PF}</td>
        <td>${equip.PC}</td>
        <td>${equip.DIF > 0 ? "+" : ""}${equip.DIF}</td>
      </tr>
    `;
  }).join("");

  const contingut = `
    <h2>Classificació</h2>

    <div style="overflow-x: auto;">
      <table class="taula-classificacio">
        <thead>
          <tr>
            <th>POS</th>
            <th>Equip</th>
            <th>PJ</th>
            <th>V</th>
            <th>E</th>
            <th>D</th>
            <th>PF</th>
            <th>PC</th>
            <th>DIF</th>
          </tr>
        </thead>

        <tbody>
          ${files}
        </tbody>
      </table>
    </div>

    <p class="nota-classificacio">
      Classificació provisional.
      Els desempats federatius es resoldran manualment.
    </p>
  `;

  const panell = document.getElementById("contingut");
  panell.innerHTML = contingut;
  panell.querySelectorAll("[data-fila-equip]").forEach(fila => {
    const index = Number(fila.dataset.filaEquip);
    fila.addEventListener("click", () => {
      mostrarFitxaEquip(equips[index].EquipID, "classificacio", index);
    });
  });
}


/**
 * Mostra la graella d'equips.
 */
function mostrarEquips() {
  const equips = [...dadesApp.equips].sort((a, b) =>
    (a.NomCurt || a.Nom).localeCompare(
      b.NomCurt || b.Nom,
      "ca"
    )
  );

  const targetes = equips.map(equip => `
    <button
      type="button"
      class="targeta-equip"
      onclick="mostrarFitxaEquip('${equip.EquipID}')"
    >
      <img
        src="./${equip.Logo}"
        alt="Escut de ${equip.NomCurt || equip.Nom}"
        loading="lazy"
      >
      <span>${equip.NomCurt || equip.Nom}</span>
    </button>
  `).join("");

  document.getElementById("contingut").innerHTML = `
    <h2>Equips</h2>

    <div class="graella-equips">
      ${targetes}
    </div>
  `;
}


/**
 * Ressalta la pestanya activa.
 */
function activarPestanya(pestanya) {
  document.querySelectorAll(
    ".menu-principal button"
  ).forEach(boto => {
    boto.classList.remove("menu-actiu");
  });

  const botoActiu = document.getElementById(
    `btn-${pestanya}`
  );

  if (botoActiu) {
    botoActiu.classList.add("menu-actiu");
  }
}


/**
 * Mostra la fitxa individual d'un equip.
 */
function mostrarFitxaEquip(equipID, origen = "equips", indexOrigen = null) {
  const equip = dadesApp.equips.find(
    e => e.EquipID === equipID
  );

  if (!equip) {
    mostrarEstat("No s'ha trobat l'equip.", true);
    return;
  }

  activarPestanya("equips");

  const estadistiques = dadesApp.classificacio.find(
    e => e.EquipID === equipID
  );

  const partits = dadesApp.partits
    .filter(p =>
      p.EquipA_ID === equipID ||
      p.EquipB_ID === equipID
    )
    .sort((a, b) =>
      `${a.Data} ${a.Hora}`.localeCompare(
        `${b.Data} ${b.Hora}`
      )
    );

  const partitsHTML = partits.map(partit => {
    const esEquipA =
      partit.EquipA_ID === equipID;

    const rivalID = esEquipA
      ? partit.EquipB_ID
      : partit.EquipA_ID;

    const rival = dadesApp.equips.find(
      e => e.EquipID === rivalID
    );

    const nomRival =
      rival?.NomCurt || rivalID;

    const puntsPropis = Number(esEquipA ? partit.PuntsA : partit.PuntsB);
    const puntsRival = Number(esEquipA ? partit.PuntsB : partit.PuntsA);
    const finalitzat = partit.Estat === "Finalitzat" &&
      [partit.PuntsA, partit.PuntsB].every(punts =>
        punts != null && String(punts).trim() !== "" && Number.isFinite(Number(punts))
      );

    let estat = "pendent";
    let etiqueta = partit.Estat === "Finalitzat"
      ? "Resultat pendent"
      : (["Programat", "Reprogramat", "Ajornat", "Suspès", "No disputat", "Descans"].includes(partit.Estat)
        ? partit.Estat : "Pendent");

    if (finalitzat) {
      if (puntsPropis > puntsRival) {
        estat = "victoria";
        etiqueta = "Victòria";
      } else if (puntsPropis < puntsRival) {
        estat = "derrota";
        etiqueta = "Derrota";
      } else {
        estat = "empat";
        etiqueta = "Empat";
      }
    }

    return `
      <article class="card partit-fitxa resultat-${estat}">
        <div>
          <h3>${esEquipA ? "vs" : "@"} ${nomRival}</h3>
          <p>${formatData(partit.Data)} · ${partit.Hora || "Hora pendent"}</p>
        </div>
        <div class="partit-fitxa-resultat">
          ${finalitzat ? `<strong>${puntsPropis} – ${puntsRival}</strong>` : ""}
          <span class="etiqueta-resultat">${etiqueta}</span>
        </div>
      </article>
    `;
  }).join("");

  document.getElementById("contingut").innerHTML = `
    <button
      type="button"
      class="card"
      id="tornar-fitxa-equip"
    >
      ← ${origen === "classificacio" ? "Tornar a la classificació" : "Tornar a equips"}
    </button>

    <div class="fitxa-equip-capcalera">
      <img
        src="./${equip.Logo}"
        alt="Escut de ${equip.NomCurt || equip.Nom}"
      >

      <h2 tabindex="-1" id="titol-fitxa-equip">${equip.NomCurt || equip.Nom}</h2>
      <p>${equip.Ciutat || ""}</p>
    </div>

    <h2>Estadístiques</h2>

    <dl class="balanc-equip">
      <div class="resultat-victoria"><dt>Victòries</dt><dd>${estadistiques?.V ?? 0}</dd></div>
      <div class="resultat-empat"><dt>Empats</dt><dd>${estadistiques?.E ?? 0}</dd></div>
      <div class="resultat-derrota"><dt>Derrotes</dt><dd>${estadistiques?.D ?? 0}</dd></div>
    </dl>
    <dl class="card dades-fitxa-equip">
      <div><dt>Posició</dt><dd>${estadistiques?.POS || "–"}</dd></div>
      <div><dt>Jugats</dt><dd>${estadistiques?.PJ ?? 0}</dd></div>
      <div><dt>A favor</dt><dd>${estadistiques?.PF ?? 0}</dd></div>
      <div><dt>En contra</dt><dd>${estadistiques?.PC ?? 0}</dd></div>
      <div><dt>Diferència</dt><dd>${estadistiques?.DIF > 0 ? "+" : ""}${estadistiques?.DIF ?? 0}</dd></div>
    </dl>

    <h2>Calendari i resultats</h2>

    ${
      partitsHTML ||
      '<p>Encara no hi ha partits.</p>'
    }
  `;

  document.getElementById("tornar-fitxa-equip").addEventListener("click", () => {
    activarPestanya(origen);
    if (origen === "classificacio") {
      mostrarClassificacio();
      document.querySelector(`[data-fila-equip="${indexOrigen}"] button`)?.focus();
    } else {
      mostrarEquips();
    }
  });
  document.getElementById("titol-fitxa-equip").focus();
}

/**
 * PLAYOFFS - projecció dinàmica segons la classificació actual.
 * Les places són provisionals fins al tancament de la fase regular.
 */
function mostrarPlayoffs() {
  const contenidor = document.getElementById("contingut");
  if (!contenidor) return;
  contenidor.replaceChildren();

  const titol = document.createElement("h2");
  titol.textContent = "Playoffs";
  contenidor.appendChild(titol);

  const avis = document.createElement("p");
  avis.className = "nota-classificacio";
  avis.textContent = "Projecció provisional segons la classificació actual. Les places poden canviar fins que acabi la fase regular; els desempats oficials encara no estan incorporats.";
  contenidor.appendChild(avis);

  const classificats = new Map();
  for (const equip of dadesApp.classificacio) {
    const pos = Number(equip.POS);
    if (Number.isInteger(pos) && pos >= 1 && pos <= 16 && !classificats.has(pos)) {
      classificats.set(pos, equip);
    }
  }

  if (classificats.size !== 16) {
    const alerta = document.createElement("p");
    alerta.className = "estat";
    alerta.textContent = `Hi ha ${classificats.size} de 16 posicions disponibles. Les places que falten es mostraran com a pendents.`;
    contenidor.appendChild(alerta);
  }

  const grups = [
    { nom: "Títol A", posicions: [1, 4, 5] },
    { nom: "Títol B", posicions: [2, 3, 6] },
    { nom: "Títol / permanència", posicions: [7, 8, 9, 10, 11] },
    { nom: "Permanència", posicions: [12, 13, 14, 15, 16] }
  ];

  const crearEquip = pos => {
    const equip = classificats.get(pos);
    const fila = document.createElement("div");
    fila.className = "equip-classificacio";
    fila.style.padding = "7px 0";
    fila.style.gap = "10px";

    const numero = document.createElement("strong");
    numero.textContent = `${pos}è`;
    numero.style.minWidth = "2.5em";
    fila.appendChild(numero);

    if (equip) {
      const logo = equip.Logo || dadesApp.equips.find(e => e.EquipID === equip.EquipID)?.Logo;
      if (logo) {
        const img = document.createElement("img");
        img.src = `./${logo}`;
        img.alt = "";
        img.loading = "lazy";
        img.className = "escut-classificacio";
        fila.appendChild(img);
      }
    }

    const nom = document.createElement("span");
    nom.textContent = equip ? (equip.NomCurt || equip.Nom || equip.EquipID) : "Equip pendent";
    fila.appendChild(nom);
    return fila;
  };

  const subtitol = document.createElement("h3");
  subtitol.textContent = "Grups segons la classificació";
  contenidor.appendChild(subtitol);

  const graella = document.createElement("div");
  graella.className = "graella-playoffs";
  graella.style.display = "grid";
  graella.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(100%, 400px), 1fr))";
  graella.style.gap = "12px";

  for (const grup of grups) {
    const targeta = document.createElement("section");
    targeta.className = "card";
    const cap = document.createElement("h3");
    cap.textContent = grup.nom;
    targeta.appendChild(cap);
    grup.posicions.forEach(pos => targeta.appendChild(crearEquip(pos)));
    graella.appendChild(targeta);
  }
  contenidor.appendChild(graella);

  const calendariTitol = document.createElement("h3");
  calendariTitol.textContent = "Enfrontaments previstos";
  contenidor.appendChild(calendariTitol);

  const jornadesPlayoff = [
    {
      nom: "PO-J1 · 17–18 d’abril de 2027",
      blocs: [
        { nom: "Títol / permanència", partits: [[7,8],[10,11],[9,7],[8,10],[11,9]] },
        { nom: "Permanència", partits: [[12,14],[13,15],[16,12],[14,13],[15,16]] }
      ]
    },
    {
      nom: "PO-J2 · 24–25 d’abril de 2027",
      blocs: [
        { nom: "Títol A", partits: [[1,4],[4,5],[5,1]] },
        { nom: "Títol B", partits: [[2,3],[3,6],[6,2]] },
        { nom: "Títol / permanència", partits: [[10,7],[8,9],[9,10],[7,11],[11,8]] },
        { nom: "Permanència", partits: [[13,12],[14,16],[16,13],[12,15],[15,14]] }        
      ]
    }
  ];

  const nomPosicio = pos => {
    const equip = classificats.get(pos);
    return equip ? (equip.NomCurt || equip.Nom || equip.EquipID) : `Posició ${pos}`;
  };

  for (const jornada of jornadesPlayoff) {
    const detall = document.createElement("details");
    detall.className = "card";
    const resum = document.createElement("summary");
    resum.textContent = jornada.nom;
    resum.style.cursor = "pointer";
    resum.style.fontWeight = "bold";
    detall.appendChild(resum);

   const graellaPartits = document.createElement("div");
graellaPartits.className = "graella-partits-playoffs";

for (const bloc of jornada.blocs) {
  const columna = document.createElement("section");
  columna.className = "bloc-partits-playoffs";

  const cap = document.createElement("h4");
  cap.textContent = bloc.nom;
  columna.appendChild(cap);

  for (const [a, b] of bloc.partits) {
    const fila = document.createElement("p");
    fila.textContent =
      `${nomPosicio(a)} (${a}è) vs ${nomPosicio(b)} (${b}è)`;
    columna.appendChild(fila);
  }

  graellaPartits.appendChild(columna);
}

detall.appendChild(graellaPartits);
    contenidor.appendChild(detall);
  }

  const pendents = [
    "PO-J3 · 8–9 de maig de 2027",
    "Final Four · 29–30 de maig de 2027"
  ];
  for (const nom of pendents) {
    const targeta = document.createElement("section");
    targeta.className = "card";
    const cap = document.createElement("h3");
    cap.textContent = nom;
    const info = document.createElement("p");
    info.textContent = "Participants i enfrontaments pendents dels resultats de les fases anteriors.";
    targeta.append(cap, info);
    contenidor.appendChild(targeta);
  }
}
