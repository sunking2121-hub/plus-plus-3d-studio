export const elfModel = {
  id: 'christmas-elf',
  title: '聖誕小精靈',
  subtitle: 'Christmas Elf · 19 步驟',
  emoji: '🧝',
  difficulty: '適合大班挑戰',
  description: '穿著黃色長褲與綠色精靈裝的聖誕小精靈，還有尖尖的綠色精靈帽和紅色小羽毛！',
  steps: [
    {
      step: 1,
      group: 'body',
      tip: '先用 7 片黃色積木拼出小精靈的兩條黃色長腿和腰部橫樑。',
      pieces: [
        { color: 'yellow', pos: [-1.8, 2.0, 0], rot: [0, 90, 90], enterOffset: [0, 2, 0] },
        { color: 'yellow', pos: [1.8, 2.0, 0], rot: [0, 90, 90], enterOffset: [0, 2, 0] },
        { color: 'yellow', pos: [-1.8, 4.8, 0], rot: [0, 0, 90], enterOffset: [0, 2, 0] },
        { color: 'yellow', pos: [1.8, 4.8, 0], rot: [0, 0, 90], enterOffset: [0, 2, 0] },
        { color: 'yellow', pos: [-1.8, 6.8, 0], rot: [0, 90, 90], enterOffset: [0, 2.5, 0] },
        { color: 'yellow', pos: [1.8, 6.8, 0], rot: [0, 90, 90], enterOffset: [0, 2.5, 0] },
        { color: 'yellow', pos: [0, 7.6, 0], rot: [0, 0, 0], enterOffset: [0, 3, 0] },
      ],
    },
    {
      step: 2,
      group: 'body',
      tip: '在兩隻腳底下裝上 4 片黑色的精靈鞋子！',
      pieces: [
        { color: 'black', pos: [-1.8, 0.5, 0.6], rot: [90, 0, 90], enterOffset: [0, -1, 1.5] },
        { color: 'black', pos: [-2.4, 0.5, -0.4], rot: [90, 0, 0], enterOffset: [-2, 0, 0] },
        { color: 'black', pos: [1.8, 0.5, 0.6], rot: [90, 0, 90], enterOffset: [0, -1, 1.5] },
        { color: 'black', pos: [2.4, 0.5, -0.4], rot: [90, 0, 0], enterOffset: [2, 0, 0] },
      ],
    },
    {
      step: 3,
      group: 'body',
      tip: '加上 1 片黑色腰帶和 2 片綠色的衣服下擺。',
      pieces: [
        { color: 'black', pos: [0, 8.6, 0.5], rot: [90, 0, 0], enterOffset: [0, 2.5, 0] },
        { color: 'green', pos: [-1.0, 9.2, 0], rot: [0, 90, 90], enterOffset: [0, 2.5, 0] },
        { color: 'green', pos: [1.0, 9.2, 0], rot: [0, 90, 90], enterOffset: [0, 2.5, 0] },
      ],
    },
    {
      step: 4,
      group: 'body',
      tip: '用 4 片綠色積木把小精靈的上衣前後左右圍起來。',
      pieces: [
        { color: 'green', pos: [0, 10.2, 1.3], rot: [0, 0, 0], enterOffset: [0, 2, 1.5] },
        { color: 'green', pos: [0, 10.2, -1.3], rot: [0, 0, 0], enterOffset: [0, 2, -1.5] },
        { color: 'green', pos: [-1.8, 10.2, 0], rot: [0, 90, 0], enterOffset: [-2, 1.5, 0] },
        { color: 'green', pos: [1.8, 10.2, 0], rot: [0, 90, 0], enterOffset: [2, 1.5, 0] },
      ],
    },
    {
      step: 5,
      group: 'body',
      tip: '在腰部左右兩側各加上 2 片綠色的精靈衣襬。',
      pieces: [
        { color: 'green', pos: [-2.8, 8.5, 0.6], rot: [0, 0, 90], enterOffset: [-2.5, 0, 0] },
        { color: 'green', pos: [-2.8, 8.5, -0.6], rot: [0, 0, 90], enterOffset: [-2.5, 0, 0] },
        { color: 'green', pos: [2.8, 8.5, 0.6], rot: [0, 0, 90], enterOffset: [2.5, 0, 0] },
        { color: 'green', pos: [2.8, 8.5, -0.6], rot: [0, 0, 90], enterOffset: [2.5, 0, 0] },
      ],
    },
    {
      step: 6,
      group: 'body',
      tip: '中間插上 1 片白色積木當作脖子。',
      pieces: [
        { color: 'white', pos: [0, 12.2, 0], rot: [0, 90, 90], enterOffset: [0, 3, 0] },
      ],
    },
    {
      step: 7,
      group: 'body',
      tip: '脖子前面加上 1 片白色的精靈領子！',
      pieces: [
        { color: 'white', pos: [0, 12.0, 1.1], rot: [90, 0, 0], enterOffset: [0, 2, 1.5] },
      ],
    },
    {
      step: 8,
      group: 'body',
      tip: '左右肩膀各加上 1 片綠色的積木。',
      pieces: [
        { color: 'green', pos: [-2.2, 11.8, 0], rot: [90, 0, 90], enterOffset: [-2, 2, 0] },
        { color: 'green', pos: [2.2, 11.8, 0], rot: [90, 0, 90], enterOffset: [2, 2, 0] },
      ],
    },
    {
      step: 9,
      group: 'body',
      tip: '拼好左右兩隻手臂：每隻手臂有 2 片綠色袖子、1 片白色袖口和 1 片膚色小手！',
      pieces: [
        { color: 'green', pos: [-3.4, 11.0, 0], rot: [0, 0, 90], enterOffset: [-2.5, 1.5, 0] },
        { color: 'green', pos: [-4.4, 10.0, 0.5], rot: [0, 90, 0], enterOffset: [-2.5, 1, 0] },
        { color: 'white', pos: [-5.2, 9.2, 0.5], rot: [90, 0, 0], enterOffset: [-2.5, 0.5, 0] },
        { color: 'peach', pos: [-6.0, 8.4, 0.5], rot: [0, 0, 90], enterOffset: [-2.5, 0, 0] },
        { color: 'green', pos: [3.4, 11.0, 0], rot: [0, 0, 90], enterOffset: [2.5, 1.5, 0] },
        { color: 'green', pos: [4.4, 10.0, 0.5], rot: [0, 90, 0], enterOffset: [2.5, 1, 0] },
        { color: 'white', pos: [5.2, 9.2, 0.5], rot: [90, 0, 0], enterOffset: [2.5, 0.5, 0] },
        { color: 'peach', pos: [6.0, 8.4, 0.5], rot: [0, 0, 90], enterOffset: [2.5, 0, 0] },
      ],
    },
    {
      step: 10,
      group: 'head',
      tip: '現在分開做小精靈的頭！先用 1 片膚色和 1 片黑色（眼睛）交叉拼好。',
      pieces: [
        { color: 'peach', pos: [0, 15.0, 0.8], rot: [0, 0, 90], enterOffset: [0, 2, 0] },
        { color: 'black', pos: [0, 15.5, 0], rot: [90, 0, 0], enterOffset: [0, 2, 1.5] },
      ],
    },
    {
      step: 11,
      group: 'head',
      tip: '在臉的後方加上另 1 片膚色積木。',
      pieces: [
        { color: 'peach', pos: [0, 15.0, -0.6], rot: [0, 0, 90], enterOffset: [0, 0, -2.5] },
      ],
    },
    {
      step: 12,
      group: 'head',
      tip: '在頭的左右兩側各加上 1 片黑色的頭髮！',
      pieces: [
        { color: 'black', pos: [-1.5, 15.5, 0], rot: [0, 90, 90], enterOffset: [-2.5, 0, 0] },
        { color: 'black', pos: [1.5, 15.5, 0], rot: [0, 90, 90], enterOffset: [2.5, 0, 0] },
      ],
    },
    {
      step: 13,
      group: 'head',
      tip: '加上 1 片綠色的帽簷。',
      pieces: [
        { color: 'green', pos: [0, 17.2, 0.8], rot: [90, 0, 0], enterOffset: [0, 2.5, 0] },
      ],
    },
    {
      step: 14,
      group: 'head',
      tip: '左右再各加 1 片綠色，把帽子邊緣圍一圈！',
      pieces: [
        { color: 'green', pos: [-1.2, 17.2, -0.4], rot: [90, 0, 90], enterOffset: [-2, 2, 0] },
        { color: 'green', pos: [1.2, 17.2, -0.4], rot: [90, 0, 90], enterOffset: [2, 2, 0] },
      ],
    },
    {
      step: 15,
      group: 'head',
      tip: '在帽子中間放上 1 片黃色的帽帶裝飾！',
      pieces: [
        { color: 'yellow', pos: [0, 18.2, 0], rot: [90, 0, 0], enterOffset: [0, 3, 0] },
      ],
    },
    {
      step: 16,
      group: 'head',
      tip: '用 2 片綠色積木往上疊出高高的精靈帽！',
      pieces: [
        { color: 'green', pos: [-0.6, 19.5, 0], rot: [0, 90, 90], enterOffset: [0, 3, 0] },
        { color: 'green', pos: [0.6, 19.5, 0], rot: [0, 90, 90], enterOffset: [0, 3, 0] },
      ],
    },
    {
      step: 17,
      group: 'head',
      tip: '在最上面加上 1 片綠色的帽尖！',
      pieces: [
        { color: 'green', pos: [0, 21.4, -0.4], rot: [0, 0, 90], enterOffset: [0, 3, 0] },
      ],
    },
    {
      step: 18,
      group: 'all',
      mergeGroup: 'head',
      enterOffset: [0, 4.5, 0],
      tip: '把做好的頭部從上往下套進身體的脖子！',
      pieces: [],
    },
    {
      step: 19,
      group: 'all',
      tip: '最後在帽子頂端加上 1 片紅色的裝飾羽毛，聖誕小精靈完成啦！',
      pieces: [
        { color: 'red', pos: [0.8, 22.6, -0.4], rot: [0, 0, 0], enterOffset: [0, 3.5, 0] },
      ],
    },
  ],
};
