// 原创花卉星座算法：四种花 → 十二星座计分 → 并列规则 → 唯一结果（无随机、不读生日）
(() => {
  const F = globalThis.FZ;
  const PTS = [3, 2, 1];
  F.calculateFlowerKeywords = sel => sel.map(id => F.flowerTraits[id]);
  F.getZodiacGreeting = z => F.zodiacGreetings[z];
  F.calculateZodiac = input => {
    if (!Array.isArray(input) || input.length !== 4) throw new Error('必须恰好选择 4 种花');
    const sel = [...input];
    if (new Set(sel).size !== 4) throw new Error('花卉不能重复');
    if (sel.some(id => !F.zodiacWeights[id])) throw new Error('未知花卉 ID');
    const S = {}, C3 = {}, C2 = {};
    Object.keys(F.zodiacSymbols).forEach(z => { S[z] = C3[z] = C2[z] = 0; });
    sel.forEach(id => F.zodiacWeights[id].forEach((z, i) => {
      S[z] += PTS[i]; if (i === 0) C3[z]++; if (i === 1) C2[z]++;
    }));
    let c = Object.keys(S).filter(z => S[z] === Math.max(...Object.values(S)));
    if (c.length > 1) { const m = Math.max(...c.map(z => C3[z])); c = c.filter(z => C3[z] === m); } // 规则一：3分次数
    if (c.length > 1) { const m = Math.max(...c.map(z => C2[z])); c = c.filter(z => C2[z] === m); } // 规则二：2分次数
    if (c.length > 1) { // 规则三：按点击顺序，逐花逐倾向，遇到的第一个候选者
      outer: for (const id of sel) for (const z of F.zodiacWeights[id]) if (c.includes(z)) { c = [z]; break outer; }
    }
    const finalZodiac = c[0];
    return {
      selectedFlowers: sel, flowerKeywords: F.calculateFlowerKeywords(sel), zodiacScores: S,
      finalZodiac, zodiacSymbol: F.zodiacSymbols[finalZodiac], greeting: F.getZodiacGreeting(finalZodiac)
    };
  };
})();
if (typeof module !== 'undefined') module.exports = globalThis.FZ;
