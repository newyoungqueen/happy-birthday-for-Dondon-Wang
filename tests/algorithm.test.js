// node tests/algorithm.test.js
require('../js/flower-data.js'); const F = require('../js/zodiac-algorithm.js');
const id = {黄玫瑰:'yellowRose',康乃馨:'carnation',小苍兰:'freesia',百合:'lily',郁金香:'tulip',非洲菊:'gerbera',满天星:'gypsophila',勿忘我:'forgetMeNot',尤加利叶:'eucalyptus',剑兰:'gladiolus',鸢尾花:'iris',大丽花:'dahlia'};
const calc = s => F.calculateZodiac(s.split(' ').map(n => id[n]));
let bad = 0; const t = (name, ok, extra = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + ' ' + extra); if (!ok) bad++; };
[['黄玫瑰 康乃馨 小苍兰 百合','狮子座'],['郁金香 非洲菊 尤加利叶 鸢尾花','水瓶座'],['满天星 勿忘我 剑兰 大丽花','天蝎座'],['黄玫瑰 非洲菊 大丽花 郁金香','狮子座']]
  .forEach(([s, e]) => { const r = calc(s); t(s, r.finalZodiac === e && r.greeting === F.zodiacGreetings[e], `→ ${r.finalZodiac} [${r.flowerKeywords.join('+')}]`); });
const r2 = calc('康乃馨 黄玫瑰 小苍兰 百合'); t('顺序改变后按并列规则重判', r2.finalZodiac === '巨蟹座', '→ ' + r2.finalZodiac);
const arr = ['lily','tulip','iris','dahlia'], copy = [...arr]; F.calculateZodiac(arr); t('不修改原数组', arr.join() === copy.join());
t('相同输入结果稳定', calc('黄玫瑰 康乃馨 小苍兰 百合').finalZodiac === calc('黄玫瑰 康乃馨 小苍兰 百合').finalZodiac);
[['少于4种',['lily','tulip','iris']],['多于4种',['lily','tulip','iris','dahlia','gerbera']],['重复花卉',['lily','lily','tulip','iris']]]
  .forEach(([n, a]) => { let thrown = false; try { F.calculateZodiac(a); } catch (e) { thrown = true; } t(n + '拒绝计算', thrown); });
process.exit(bad ? 1 : 0);
