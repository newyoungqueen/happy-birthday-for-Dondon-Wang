// 花卉数据：改性格/权重/赠语/图片路径只需要改这个文件
(() => {
  // id, 中文名, 性格, 图片文件名, 三个星座倾向（依次 3 / 2 / 1 分）
  const T = [
    ['yellowRose','黄玫瑰','热忱','yellow-rose','狮子座','白羊座','射手座'],
    ['carnation','康乃馨','温柔','carnation','巨蟹座','金牛座','双鱼座'],
    ['freesia','小苍兰','澄澈','freesia','双子座','水瓶座','天秤座'],
    ['lily','百合','纯粹','lily','处女座','摩羯座','金牛座'],
    ['tulip','郁金香','优雅','tulip','天秤座','金牛座','狮子座'],
    ['gerbera','非洲菊','明朗','gerbera','白羊座','狮子座','双子座'],
    ['gypsophila','满天星','坚韧','gypsophila','摩羯座','处女座','天蝎座'],
    ['forgetMeNot','勿忘我','深情','forget-me-not','双鱼座','巨蟹座','天蝎座'],
    ['eucalyptus','尤加利叶','沉静','eucalyptus','水瓶座','摩羯座','处女座'],
    ['gladiolus','剑兰','坚定','gladiolus','天蝎座','白羊座','摩羯座'],
    ['iris','鸢尾花','灵性','iris','射手座','水瓶座','双子座'],
    ['dahlia','大丽花','绚烂','dahlia','狮子座','天秤座','天蝎座']
  ];
  const by = i => Object.fromEntries(T.map(r => [r[0], r[i]]));
  const F = globalThis.FZ = { order: T.map(r => r[0]) };
  F.flowerNames = by(1);
  F.flowerTraits = by(2);
  F.flowerImages = Object.fromEntries(T.map(r => [r[0], `assets/flower-${r[3]}.png`]));
  F.zodiacWeights = Object.fromEntries(T.map(r => [r[0], r.slice(4)]));
  F.assets = { video:'assets/intro-video.mp4', background:'assets/background.png', bouquet:'assets/flower-bouquet.png', stamp:'assets/sold-out.webp', photo:'assets/final-photo.png' };
  // 音乐：从花卡展示起播放；音效：ENTER / 点花卡 / 续写缘分 共用同一个文件（请放入之前网站用的那个）
  F.audio = { bgm:'assets/bgm-babylon.mp3', click:'assets/sfx-click.mp3' };
  F.timing = { showcase:60000 };
  F.medalLayout = { centerY:.42, centerPortrait:.40, minD:.36 }; // 勋章中心高度（占屏高）与最小直径
  F.zodiacSymbols = { 白羊座:'♈',金牛座:'♉',双子座:'♊',巨蟹座:'♋',狮子座:'♌',处女座:'♍',天秤座:'♎',天蝎座:'♏',射手座:'♐',摩羯座:'♑',水瓶座:'♒',双鱼座:'♓' };
  F.zodiacGreetings = {
    白羊座:'22岁，愿你永远拥有奔向热爱的勇气，不惧出发，不畏山海。',
    金牛座:'22岁，愿你在自己的节奏里慢慢生长，收获所有值得等待的美好。',
    双子座:'22岁，愿你始终对世界充满好奇，在无数种可能中遇见惊喜。',
    巨蟹座:'22岁，愿你永远有爱人的能力，也永远有被温柔以待的幸运。',
    狮子座:'22岁，愿你大胆闪耀，不必迎合任何人的目光，只做自己的太阳。',
    处女座:'22岁，愿你在认真生活的同时，也学会拥抱不完美的浪漫。',
    天秤座:'22岁，愿你遇见美好的人与事，在纷繁世界里始终保持优雅与热爱。',
    天蝎座:'22岁，愿你始终忠于内心，在深情与坚定中活出自己的力量。',
    射手座:'22岁，愿你永远自由而热烈，带着好奇心去看更辽阔的世界。',
    摩羯座:'22岁，愿你的每一份坚持都有回响，也别忘了沿途的风景。',
    水瓶座:'22岁，愿你永远保持独特，不被定义，活成自己喜欢的模样。',
    双鱼座:'22岁，愿你保有浪漫与柔软，在现实世界里依然敢于做梦。'
  };
})();
