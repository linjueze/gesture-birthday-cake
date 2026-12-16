// 修改页面设置及 5 封来信后直接发布，无需构建。每封信的 id 与游戏一一对应。
export const SITE_CONFIG = {
  title: '21 岁生日大冒险',
  storageKey: 'birthday-arcade-21-v1',
  helpAfter: 25,
  helpFailures: 2,
}

const firstCard =
  'https://linjueze.github.io/3d-birthday-cards/letter/?c=z.RcxBaoNAAIXhq6Rv_YQZZ3R0ll31DpLFVE0iMUaMbQmlIGmgBHqEQHe9QA_gYUokxygJhi4_3s97xTOsJFpYpK7Kyrws5ovWS90yB1HD4sW1eZOuy3UDYgaLTd4UMxANLMqiArGCxYOr6-3kvmjaRea2d5Nh3w-HbjgeTv37sO9P37vh-HXuPs8fP7_dDsQGFosnV81BPMLCF77xhPSEBLGExQpEBotL28ImSUhfCRojKIWYMokYakMVx6MVTaho_Gh0QK1DBvq2G_paUMtgtJRUWlBKxeji-Pr932uaUFNq_-rp2x8'

// 将 from 改成寄信人的昵称，url 改成完整的贺卡网址（保留引号）。
export const LETTERS_CONFIG = [
  {
    id: 1,
    gameKey: 'mario',
    from: '小林',
    title: '致 21 岁的你',
    tagline: '愿你永远有向前奔跑的勇气',
    paperColor: '#ffdda9',
    sealColor: '#ff756b',
    expression: 'smile',
    url: firstCard,
  },
  {
    id: 2,
    gameKey: 'miner',
    from: 'Boring',
    title: '星光宝藏',
    tagline: '愿你找到生活里闪闪发光的小事',
    paperColor: '#ffbace',
    sealColor: '#f65084',
    expression: 'wink',
    url: 'https://linjueze.github.io/3d-birthday-cards/l/?c=5.RY5BSsNAFEDppovQnYdw5SVciBcRcaPgASRtok01gwqR1mZKE4hSSW1iFU006bj1FlLn_z-zyhVKyMLde_AWb8__bu8fnB4dH85b5E1x-AAilvlNVXSNtcnRFujcyq85xffAZ9oqlVU2DHlGj9c0tnX4TnFSFa6hw09wnmRmUi-vvUn-XeZT5APyZjJjsHBpbMNVH1Pvz-wZaAu95OryBdNMCW7gUsgygAFTYR2qj4R8H71VMzZp757U0zuwcnQ8gvM3tYhUciHLoCpcfI5UMkHrVfcZRAyHAd6lusvOOlutn-3fDQ',
  },
  {
    id: 3,
    gameKey: 'ninja',
    from: '好友 B',
    title: '今日份甜蜜',
    tagline: '愿每一天都像第一口蛋糕那么甜',
    paperColor: '#ffe38d',
    sealColor: '#ff9c36',
    expression: 'starry',
    url: firstCard, // 占位，替换为好友 B 的链接
  },
  {
    id: 4,
    gameKey: 'snake',
    from: '好友 C',
    title: '彩虹愿望',
    tagline: '愿你慢慢长大，一路都有好朋友',
    paperColor: '#acf1d8',
    sealColor: '#38c4a5',
    expression: 'blush',
    url: firstCard, // 占位，替换为好友 C 的链接
  },
  {
    id: 5,
    gameKey: 'shooter',
    from: '好友 D',
    title: '写给未来',
    tagline: '愿你自在飞往喜欢的那颗星球',
    paperColor: '#cebdff',
    sealColor: '#9a77ed',
    expression: 'happy',
    url: firstCard, // 占位，替换为好友 D 的链接
  },
]
