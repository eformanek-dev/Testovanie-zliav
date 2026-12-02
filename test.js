javascript:(() => {
  const sel = window.getSelection().toString().trim();
  const clean = sel.replace(/\u00a0/g, " ").replace(/\s+/g, " ");

  const pctMatches = [...clean.matchAll(/(-?\d+(?:[.,]\d+)?)\s*%/g)].map(m =>
    Math.abs(parseFloat(m[1].replace(",", ".")))
  );

  const withoutPct = clean.replace(/-?\d+(?:[.,]\d+)?\s*%/g, " ");
  const rawNums = [...withoutPct.matchAll(/\d[\d\s.,]*\d|\d+/g)].map(m => m[0].trim());

  const parsePrice = (str) => {
    if (!str) return NaN;
    let s = String(str).replace(/\s+/g, "").trim();
    const lastComma = s.lastIndexOf(",");
    const lastDot = s.lastIndexOf(".");
    const sepIndex = Math.max(lastComma, lastDot);

    if (sepIndex !== -1) {
      const decimals = s.slice(sepIndex + 1);
      if (decimals.length === 1 || decimals.length === 2) {
        const intPart = s.slice(0, sepIndex).replace(/[.,]/g, "");
        return parseFloat(intPart + "." + decimals);
      }
    }
    return parseFloat(s.replace(/[.,]/g, ""));
  };

  let prices = rawNums
    .map(parsePrice)
    .filter(n => !Number.isNaN(n) && n > 0);

  if (prices.length < 2) {
    if (prices.length === 1) {
      const known = prices[0];
      const input = prompt(
        "Našla sa len jedna cena: " + known.toFixed(2) + "\nZadajte druhú cenu (pôvodnú alebo zľavnenú):"
      );
      if (input === null) return;
      const second = parsePrice(input);
      if (Number.isNaN(second) || second <= 0) {
        alert("Neplatná suma.");
        return;
      }
      prices = [known, second];
    } else {
      const p1Input = prompt(
        "V označení neboli nájdené dve ceny.\nZadajte prvú cenu (napr. pôvodnú alebo zľavnenú):"
      );
      if (p1Input === null) return;
      const p1 = parsePrice(p1Input);

      const p2Input = prompt(
        "Zadajte druhú cenu (zľavnenú alebo pôvodnú):"
      );
      if (p2Input === null) return;
      const p2 = parsePrice(p2Input);

      if (Number.isNaN(p1) || p1 <= 0 || Number.isNaN(p2) || p2 <= 0) {
        alert("Neplatné sumy.");
        return;
      }
      prices = [p1, p2];
    }
  }

  let declaredPct = pctMatches.length > 0 ? pctMatches[0] : null;
  if (declaredPct === null) {
    const pctInput = prompt(
      "Uvedená % zľava sa v texte nenašla.\nAk je na stránke uvedená, napíšte ju (inak nechajte prázdne):"
    );
    if (pctInput !== null && pctInput.trim() !== "") {
      const parsedPct = parsePrice(pctInput);
      if (!Number.isNaN(parsedPct) && parsedPct >= 0) {
        declaredPct = parsedPct;
      }
    }
  }

  const sortedPrices = [...prices].sort((a, b) => b - a);
  const originalPrice = sortedPrices[0];
  const discountedPrice = sortedPrices[sortedPrices.length - 1];

  const absDiscount = originalPrice - discountedPrice;
  const calcPct = (absDiscount / originalPrice) * 100;

  let report = [];
  report.push("Označený text: " + (clean || "(bez označenia – ručný vstup)"));
  report.push("----------------------------------------");
  report.push("Použité sumy: " + prices.map(p => p.toFixed(2)).join(" | "));
  report.push("Cena pred zľavou (max): " + originalPrice.toFixed(2));
  report.push("Zľavnená cena (min): " + discountedPrice.toFixed(2));
  report.push("Rozdiel (zľava v sumách): " + absDiscount.toFixed(2));
  report.push("Vypočítaná zľava: " + calcPct.toFixed(2) + " %");

  if (declaredPct !== null) {
    const expectedDiscounted = originalPrice * (1 - declaredPct / 100);
    const diffPct = Math.abs(calcPct - declaredPct);
    const diffPrice = Math.abs(discountedPrice - expectedDiscounted);

    report.push("Uvedená zľava na stránke: " + declaredPct.toFixed(2) + " %");
    report.push("Očakávaná cena po zľave: " + expectedDiscounted.toFixed(2));
    report.push("Odchýlka zľavy: " + diffPct.toFixed(2) + " p. b. (" + diffPrice.toFixed(2) + ")");
    report.push("----------------------------------------");

    if (diffPct <= 1.0 && diffPrice <= 0.05) {
      report.push("VÝSLEDOK: Zľava sedí (v rámci tolerancie zaokrúhlenia).");
    } else {
      report.push("POZOR: Zistený nesúlad medzi cenami a uvedenou zľavou!");
    }
  } else {
    report.push("----------------------------------------");
    report.push("Uvedená % zľava nebola zadaná.");
    if (discountedPrice > originalPrice) {
      report.push("POZOR: Zľavnená cena je vyššia než pôvodná!");
    } else if (discountedPrice === originalPrice) {
      report.push("POZOR: Cena sa nezmenila (0 % zľava).");
    } else {
      report.push("INFO: Zľava je matematicky klesajúca.");
    }
  }

  alert(report.join("\n"));
})();
