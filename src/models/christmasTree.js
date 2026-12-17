export const christmasTreeModel = {
  id: 'christmas-tree',
  title: '聖誕樹',
  subtitle: 'Christmas Tree · 13 步驟',
  emoji: '🎄',
  difficulty: '適合中大班',
  description: '先裝好圓盤底座與棕色樹幹，再一層一層加上綠葉、雪花與彩色裝飾，最後放上閃亮星星！',
  steps: [
    {
      step: 1,
      group: 'main',
      tip: '先把白色的圓環卡進綠色圓盤底座，翻面後再從上面壓入紅色的圓環！',
      pieces: [
        { shape: 'baseplate', color: 'green', pos: [0, 0.4, 0], rot: [0, 0, 0], enterOffset: [0, 1.5, 0] },
        { shape: 'hub', color: 'white', pos: [0, 0.15, 0], rot: [0, 0, 0], enterOffset: [0, -1.5, 0] },
        { shape: 'hub', color: 'red', pos: [0, 0.72, 0], rot: [0, 0, 0], enterOffset: [0, 2.5, 0] },
      ],
    },
    {
      step: 2,
      group: 'main',
      tip: '把 1 片棕色的積木直直插進底座正中間，當作樹幹。',
      pieces: [
        { color: 'brown', pos: [0, 2.8, 0], rot: [0, 0, 90], enterOffset: [0, 3, 0] },
      ],
    },
    {
      step: 3,
      group: 'main',
      tip: '用 3 片深綠色和 2 片綠色，在樹幹上拼出第一層寬寬的樹枝！',
      pieces: [
        { color: 'darkGreen', pos: [0, 4.5, 0], rot: [0, 0, 0], enterOffset: [0, 2.5, 0] },
        { color: 'darkGreen', pos: [-2.1, 4.5, 0.6], rot: [0, 0, 90], enterOffset: [-2, 1.5, 0] },
        { color: 'darkGreen', pos: [2.1, 4.5, 0.6], rot: [0, 0, 90], enterOffset: [2, 1.5, 0] },
        { color: 'green', pos: [-4.1, 4.5, 0], rot: [0, 0, 0], enterOffset: [-2.5, 1, 0] },
        { color: 'green', pos: [4.1, 4.5, 0], rot: [0, 0, 0], enterOffset: [2.5, 1, 0] },
      ],
    },
    {
      step: 4,
      group: 'main',
      tip: '在左右兩側的樹枝尖端各加上 1 片白色的積木，像積雪一樣！',
      pieces: [
        { color: 'white', pos: [-4.8, 3.8, 1.0], rot: [90, 0, 90], enterOffset: [-2, 1.5, 1] },
        { color: 'white', pos: [4.8, 3.8, 1.0], rot: [90, 0, 90], enterOffset: [2, 1.5, 1] },
      ],
    },
    {
      step: 5,
      group: 'main',
      tip: '轉一下方向，用 3 片深綠色和 2 片綠色做出前後交叉的樹枝！',
      pieces: [
        { color: 'darkGreen', pos: [0, 6.2, 0], rot: [0, 90, 0], enterOffset: [0, 2.5, 0] },
        { color: 'darkGreen', pos: [0.6, 6.2, -2.1], rot: [0, 90, 90], enterOffset: [0, 1.5, -2] },
        { color: 'darkGreen', pos: [0.6, 6.2, 2.1], rot: [0, 90, 90], enterOffset: [0, 1.5, 2] },
        { color: 'green', pos: [0, 6.2, -4.1], rot: [0, 90, 0], enterOffset: [0, 1, -2.5] },
        { color: 'green', pos: [0, 6.2, 4.1], rot: [0, 90, 0], enterOffset: [0, 1, 2.5] },
      ],
    },
    {
      step: 6,
      group: 'main',
      tip: '在前後兩邊加上紫色和粉紅色的漂亮裝飾球！',
      pieces: [
        { color: 'purple', pos: [-0.8, 5.5, 4.5], rot: [90, 0, 0], enterOffset: [0, 1.5, 2] },
        { color: 'pink', pos: [0.8, 5.5, -4.5], rot: [90, 0, 0], enterOffset: [0, 1.5, -2] },
      ],
    },
    {
      step: 7,
      group: 'main',
      tip: '往上疊一層：中間放 1 片深綠色，左右各放 1 片綠色。',
      pieces: [
        { color: 'darkGreen', pos: [0, 8.2, 0], rot: [0, 0, 0], enterOffset: [0, 2.5, 0] },
        { color: 'green', pos: [-2.4, 8.2, 0], rot: [0, 0, 90], enterOffset: [-2, 2, 0] },
        { color: 'green', pos: [2.4, 8.2, 0], rot: [0, 0, 90], enterOffset: [2, 2, 0] },
      ],
    },
    {
      step: 8,
      group: 'main',
      tip: '在這一層的左右樹枝上再點綴 2 片白色的雪花。',
      pieces: [
        { color: 'white', pos: [-3.1, 8.2, 1.0], rot: [90, 0, 90], enterOffset: [-2, 1.5, 1] },
        { color: 'white', pos: [3.1, 8.2, -1.0], rot: [90, 0, 90], enterOffset: [2, 1.5, -1] },
      ],
    },
    {
      step: 9,
      group: 'main',
      tip: '再往上疊一層十字交叉：中間 1 片深綠色，前後各 1 片綠色。',
      pieces: [
        { color: 'darkGreen', pos: [0, 10.2, 0], rot: [0, 90, 0], enterOffset: [0, 2.5, 0] },
        { color: 'green', pos: [0, 10.2, -2.2], rot: [0, 90, 90], enterOffset: [0, 2, -2] },
        { color: 'green', pos: [0, 10.2, 2.2], rot: [0, 90, 90], enterOffset: [0, 2, 2] },
      ],
    },
    {
      step: 10,
      group: 'main',
      tip: '在正中間往上插 1 片深綠色積木，讓聖誕樹長高！',
      pieces: [
        { color: 'darkGreen', pos: [0, 12.2, 0], rot: [0, 0, 90], enterOffset: [0, 3, 0] },
      ],
    },
    {
      step: 11,
      group: 'main',
      tip: '在樹的上方掛上 1 片紫色和 1 片粉紅色的小裝飾。',
      pieces: [
        { color: 'purple', pos: [-1.4, 10.8, 1.4], rot: [90, 0, 0], enterOffset: [-1.5, 2, 1.5] },
        { color: 'pink', pos: [1.4, 10.8, -1.4], rot: [90, 0, 0], enterOffset: [1.5, 2, -1.5] },
      ],
    },
    {
      step: 12,
      group: 'main',
      tip: '在最頂端加上 1 片綠色的樹尖！',
      pieces: [
        { color: 'green', pos: [0, 14.2, 0], rot: [0, 90, 90], enterOffset: [0, 3, 0] },
      ],
    },
    {
      step: 13,
      group: 'main',
      tip: '最後用 2 片黃色積木交叉拼成閃亮的星星，放在樹頂就完成啦！',
      pieces: [
        { color: 'yellow', pos: [0, 16.5, 0], rot: [0, 0, 0], enterOffset: [0, 3.5, 0] },
        { color: 'yellow', pos: [0, 16.5, 0], rot: [0, 90, 90], enterOffset: [0, 4.5, 0] },
      ],
    },
  ],
};
