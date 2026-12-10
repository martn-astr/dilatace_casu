type Razeni = "vzdalenost-vzestupne" | "rychlost-sestupne" | "cas-na-palube-vzestupne";

const RYCHLOST_SVETLA_KM_S = 299792.458;

interface ZaznamDilatace {
  vzdalenost: number;
  rychlost: number;
  casNaZemi: number;
  casNaPalube: number;
  rozdilCasu: number;
  faktorDilatace: number;
}

const zaznamy: ZaznamDilatace[] = [];

function vypocitejDilataci(vzdalenost: number, rychlostKmS: number): ZaznamDilatace {
  const pomerRychlosti = rychlostKmS / RYCHLOST_SVETLA_KM_S;
  const faktorDilatace = 1 / Math.sqrt(1 - pomerRychlosti * pomerRychlosti);
  const casNaZemi = vzdalenost / pomerRychlosti;
  const casNaPalube = casNaZemi / faktorDilatace;

  return {
    vzdalenost,
    rychlost: rychlostKmS,
    casNaZemi,
    casNaPalube,
    rozdilCasu: casNaZemi - casNaPalube,
    faktorDilatace,
  };
}

const formular = document.querySelector("#dilatace-form") as HTMLFormElement;
const vzdalenostInput = document.querySelector("#vzdalenost") as HTMLInputElement;
const rychlostInput = document.querySelector("#rychlost") as HTMLInputElement;
const razeniInput = document.querySelector("#razeni") as HTMLSelectElement;
const radky = document.querySelector("#radky") as HTMLTableSectionElement;
const tabulka = document.querySelector("#tabulka") as HTMLTableElement;
const prazdne = document.querySelector("#prazdne") as HTMLParagraphElement;
const pocet = document.querySelector("#pocet") as HTMLParagraphElement;
const stav = document.querySelector("#stav") as HTMLParagraphElement;
const vymazat = document.querySelector("#vymazat") as HTMLButtonElement;

if (
  !formular ||
  !vzdalenostInput ||
  !rychlostInput ||
  !razeniInput ||
  !radky ||
  !tabulka ||
  !prazdne ||
  !pocet ||
  !stav ||
  !vymazat
) {
  throw new Error("V HTML chybí některý požadovaný prvek.");
}

function seradZaznamy(razeni: Razeni): void {
  if (razeni === "rychlost-sestupne") {
    zaznamy.sort((a, b) => b.rychlost - a.rychlost);
  } else if (razeni === "cas-na-palube-vzestupne") {
    zaznamy.sort((a, b) => a.casNaPalube - b.casNaPalube);
  } else {
    zaznamy.sort((a, b) => a.vzdalenost - b.vzdalenost);
  }
}

function formatujCislo(hodnota: number, desetinnaMista = 2): string {
  return hodnota.toLocaleString("cs-CZ", {
    maximumFractionDigits: desetinnaMista,
  });
}

function vykresliTabulku(): void {
  seradZaznamy(razeniInput.value as Razeni);
  radky.replaceChildren();

  zaznamy.forEach((zaznam, index) => {
    const tr = document.createElement("tr");
    const hodnoty = [
      String(index + 1),
      `${formatujCislo(zaznam.vzdalenost)} ly`,
      `${formatujCislo(zaznam.rychlost, 3)} km/s`,
      `${formatujCislo(zaznam.casNaZemi)} roku`,
      `${formatujCislo(zaznam.casNaPalube)} roku`,
      `${formatujCislo(zaznam.rozdilCasu)} roku`,
      formatujCislo(zaznam.faktorDilatace, 3),
    ];

    hodnoty.forEach((hodnota) => {
      const td = document.createElement("td");
      td.textContent = hodnota;
      tr.appendChild(td);
    });

    radky.appendChild(tr);
  });

  const n = zaznamy.length;
  pocet.textContent = `${n} ${n === 1 ? "výsledek" : n >= 2 && n <= 4 ? "výsledky" : "výsledků"}`;
  tabulka.hidden = n === 0;
  prazdne.hidden = n !== 0;
}

formular.addEventListener("submit", (udalost: SubmitEvent): void => {
  udalost.preventDefault();

  const vzdalenost = vzdalenostInput.valueAsNumber;
  const rychlostKmS = rychlostInput.valueAsNumber;

  if (
    !Number.isFinite(vzdalenost) ||
    vzdalenost <= 0 ||
    !Number.isFinite(rychlostKmS) ||
    rychlostKmS <= 0 ||
    rychlostKmS >= RYCHLOST_SVETLA_KM_S
  ) {
    stav.textContent = `Zadejte kladnou rychlost nižší než ${formatujCislo(RYCHLOST_SVETLA_KM_S, 3)} km/s.`;
    return;
  }

  const zaznam = vypocitejDilataci(vzdalenost, rychlostKmS);
  zaznamy.push(zaznam);
  stav.textContent =
    `Na Zemi uplyne ${formatujCislo(zaznam.casNaZemi)} roku, na palubě ${formatujCislo(zaznam.casNaPalube)} roku.`;
  vykresliTabulku();
  formular.reset();
  vzdalenostInput.focus();
});

razeniInput.addEventListener("change", vykresliTabulku);

vymazat.addEventListener("click", (): void => {
  zaznamy.length = 0;
  vykresliTabulku();
  stav.textContent = "Všechny výsledky byly vymazány.";
});

vykresliTabulku();
