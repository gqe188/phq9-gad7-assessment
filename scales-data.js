(function () {
  "use strict";

  const OPTION_SETS = {
    phqGad: [
      { value: 0, key: "1", label: "完全不会", sub: "过去两周几乎没有出现" },
      { value: 1, key: "2", label: "好几天", sub: "大约 2–6 天出现过" },
      { value: 2, key: "3", label: "超过一半的天数", sub: "大约 7–11 天出现过" },
      { value: 3, key: "4", label: "几乎每天", sub: "几乎天天如此（12–14 天）" }
    ],
    zung: [
      { value: 1, key: "1", label: "没有或很少时间", sub: "过去一周内出现 ≤ 1 天" },
      { value: 2, key: "2", label: "小部分时间", sub: "过去一周内出现 1–2 天" },
      { value: 3, key: "3", label: "相当多时间", sub: "过去一周内出现 3–4 天" },
      { value: 4, key: "4", label: "绝大部分或全部时间", sub: "过去一周内出现 5–7 天" }
    ],
    bai: [
      { value: 0, key: "1", label: "无", sub: "过去一周内几乎没有此症状" },
      { value: 1, key: "2", label: "轻度", sub: "虽有出现，但无多大烦扰" },
      { value: 2, key: "3", label: "中度", sub: "感到明显不适，但尚能忍受" },
      { value: 3, key: "4", label: "重度", sub: "感到极度困扰，只能勉强忍受" }
    ],
    dass: [
      { value: 0, key: "1", label: "不符合", sub: "过去一周内从未这样" },
      { value: 1, key: "2", label: "有时符合", sub: "有时或小部分时间如此" },
      { value: 2, key: "3", label: "常常符合", sub: "相当多时间或经常如此" },
      { value: 3, key: "4", label: "总是符合", sub: "大多数或几乎所有时间如此" }
    ],
    scl90: [
      { value: 1, key: "1", label: "从无", sub: "自觉并无该项症状（1 分）" },
      { value: 2, key: "2", label: "很轻", sub: "有该症状，但并无实际影响（2 分）" },
      { value: 3, key: "3", label: "中等", sub: "有该症状，并有一定程度影响（3 分）" },
      { value: 4, key: "4", label: "偏重", sub: "症状相当明显，影响较重（4 分）" },
      { value: 5, key: "5", label: "严重", sub: "症状频度和强度都十分严重（5 分）" }
    ],
    impact: [
      { value: 0, key: "1", label: "完全没有困难", sub: "日常工作、学习与社交基本不受影响" },
      { value: 1, key: "2", label: "有些困难", sub: "需要多花一点力气维持日常事务" },
      { value: 2, key: "3", label: "非常困难", sub: "明显影响了效率、家务或人际相处" },
      { value: 3, key: "4", label: "极其困难", sub: "已经很难正常维持工作或日常生活" }
    ]
  };

  const PHQ9_QUESTIONS = [
    { id: "phq1", scale: "PHQ-9", tag: "兴趣与动力", text: "做事时提不起劲或没有兴趣" },
    { id: "phq2", scale: "PHQ-9", tag: "低落情绪", text: "感到心情低落、沮丧或绝望" },
    { id: "phq3", scale: "PHQ-9", tag: "睡眠节律", text: "入睡困难、睡不安稳或睡眠过多" },
    { id: "phq4", scale: "PHQ-9", tag: "精力与疲劳", text: "感觉疲倦或没有活力" },
    { id: "phq5", scale: "PHQ-9", tag: "食欲变化", text: "食欲不振或吃太多" },
    { id: "phq6", scale: "PHQ-9", tag: "自我评价", text: "觉得自己很糟——或觉得自己很失败，或让自己或家人失望" },
    { id: "phq7", scale: "PHQ-9", tag: "注意力", text: "对事物专注有困难，例如阅读报纸或看电视时" },
    { id: "phq8", scale: "PHQ-9", tag: "精神运动状态", text: "动作或说话速度缓慢到别人已经察觉？或正好相反——烦躁或坐立不安、动来动去的情况更胜于平常" },
    { id: "phq9", scale: "PHQ-9", tag: "安全警示项", text: "有不如死掉或用某种方式伤害自己的念头", safetyItem: true }
  ];

  const GAD7_QUESTIONS = [
    { id: "gad1", scale: "GAD-7", tag: "紧张急切", text: "感觉紧张、焦虑或急切" },
    { id: "gad2", scale: "GAD-7", tag: "担忧控制", text: "不能够停止或控制担忧" },
    { id: "gad3", scale: "GAD-7", tag: "泛化担忧", text: "对各种各样的事情担忧过多" },
    { id: "gad4", scale: "GAD-7", tag: "放松困难", text: "很难放松下来" },
    { id: "gad5", scale: "GAD-7", tag: "坐立不安", text: "由于不安而无法静坐" },
    { id: "gad6", scale: "GAD-7", tag: "易怒烦躁", text: "变得容易烦恼或急躁" },
    { id: "gad7", scale: "GAD-7", tag: "恐惧预感", text: "感到似乎将有可怕的事情发生而害怕" }
  ];

  // Zung SDS: 20 items, reverse-scored: 2, 5, 6, 11, 12, 14, 16, 17, 18, 20
  const SDS_QUESTIONS = [
    { id: "sds1", scale: "SDS", tag: "情绪低落", text: "我觉得闷闷不乐，情绪低沉" },
    { id: "sds2", scale: "SDS", tag: "晨重夜轻（反向）", text: "我觉得一天之中早晨最好", reverse: true },
    { id: "sds3", scale: "SDS", tag: "易哭感", text: "我一阵阵哭出来或觉得想哭" },
    { id: "sds4", scale: "SDS", tag: "夜间睡眠", text: "我晚上睡眠不好" },
    { id: "sds5", scale: "SDS", tag: "食欲情况（反向）", text: "我吃得跟平常一样多", reverse: true },
    { id: "sds6", scale: "SDS", tag: "亲密愉悦（反向）", text: "我与异性密切接触时和以往一样感到愉快", reverse: true },
    { id: "sds7", scale: "SDS", tag: "体重下降", text: "我发觉我的体重在下降" },
    { id: "sds8", scale: "SDS", tag: "躯体不适", text: "我有便秘的苦恼" },
    { id: "sds9", scale: "SDS", tag: "心悸", text: "我心跳比平时快" },
    { id: "sds10", scale: "SDS", tag: "无故疲乏", text: "我无缘无故地感到疲乏" },
    { id: "sds11", scale: "SDS", tag: "思维清晰（反向）", text: "我的头脑跟平常一样清楚", reverse: true },
    { id: "sds12", scale: "SDS", tag: "做事能力（反向）", text: "我觉得经常做的事情并没有困难", reverse: true },
    { id: "sds13", scale: "SDS", tag: "坐立不安", text: "我觉得不安而平静不下来" },
    { id: "sds14", scale: "SDS", tag: "未来希望（反向）", text: "我对将来抱有希望", reverse: true },
    { id: "sds15", scale: "SDS", tag: "易激惹", text: "我比平常容易生气激动" },
    { id: "sds16", scale: "SDS", tag: "决断力（反向）", text: "我觉得作出决定是容易的", reverse: true },
    { id: "sds17", scale: "SDS", tag: "自我价值（反向）", text: "我觉得自己是个有用的人，有人需要我", reverse: true },
    { id: "sds18", scale: "SDS", tag: "生活意义（反向）", text: "我的生活过得很有意思", reverse: true },
    { id: "sds19", scale: "SDS", tag: "安全警示项", text: "我认为如果我死了别人会生活得好些", safetyItem: true },
    { id: "sds20", scale: "SDS", tag: "日常兴趣（反向）", text: "平常感兴趣的事我仍然照样感兴趣", reverse: true }
  ];

  // Zung SAS: 20 items, reverse-scored: 5, 9, 13, 17, 19
  const SAS_QUESTIONS = [
    { id: "sas1", scale: "SAS", tag: "紧张着急", text: "我觉得比平常容易紧张和着急" },
    { id: "sas2", scale: "SAS", tag: "无故害怕", text: "我无缘无故地感到害怕" },
    { id: "sas3", scale: "SAS", tag: "烦乱惊恐", text: "我容易心里烦乱或觉得惊恐" },
    { id: "sas4", scale: "SAS", tag: "失控感", text: "我觉得我可能将要发疯" },
    { id: "sas5", scale: "SAS", tag: "安全感（反向）", text: "我觉得一切都很好，也不会发生什么不幸", reverse: true },
    { id: "sas6", scale: "SAS", tag: "震颤发抖", text: "我手脚发抖打颤" },
    { id: "sas7", scale: "SAS", tag: "躯体疼痛", text: "我因为头痛、颈痛和背痛而苦恼" },
    { id: "sas8", scale: "SAS", tag: "衰弱疲乏", text: "我感觉容易衰弱和疲乏" },
    { id: "sas9", scale: "SAS", tag: "平静静坐（反向）", text: "我觉得心平气和，并且容易安静坐着", reverse: true },
    { id: "sas10", scale: "SAS", tag: "心悸", text: "我觉得心跳得很快" },
    { id: "sas11", scale: "SAS", tag: "阵发性头晕", text: "我因为一阵阵头晕而苦恼" },
    { id: "sas12", scale: "SAS", tag: "晕厥感", text: "我有晕倒发作，或觉得要晕倒似的" },
    { id: "sas13", scale: "SAS", tag: "呼吸顺畅（反向）", text: "我呼气吸气都感到很容易", reverse: true },
    { id: "sas14", scale: "SAS", tag: "麻木刺痛", text: "我手脚麻木和刺痛" },
    { id: "sas15", scale: "SAS", tag: "胃部不适", text: "我因为胃痛和消化不良而苦恼" },
    { id: "sas16", scale: "SAS", tag: "尿频", text: "我常常要小便" },
    { id: "sas17", scale: "SAS", tag: "手部温干（反向）", text: "我的手常常是干燥温暖的", reverse: true },
    { id: "sas18", scale: "SAS", tag: "脸红发热", text: "我脸红发热" },
    { id: "sas19", scale: "SAS", tag: "安睡（反向）", text: "我容易入睡并且一夜睡得很好", reverse: true },
    { id: "sas20", scale: "SAS", tag: "恶梦", text: "我做恶梦" }
  ];

  // BDI-II: 21 items with custom 4 statements each
  const BDI2_QUESTIONS = [
    {
      id: "bdi1", scale: "BDI-II", tag: "悲伤情绪", text: "悲伤",
      options: [
        { value: 0, key: "1", label: "我不感到悲伤" },
        { value: 1, key: "2", label: "我经常感到悲伤" },
        { value: 2, key: "3", label: "我一直感到悲伤" },
        { value: 3, key: "4", label: "我悲伤或痛苦到无法忍受" }
      ]
    },
    {
      id: "bdi2", scale: "BDI-II", tag: "悲观预期", text: "悲观",
      options: [
        { value: 0, key: "1", label: "我对自己的未来并不感到泄气" },
        { value: 1, key: "2", label: "我对未来比以往更感到泄气" },
        { value: 2, key: "3", label: "我觉得事情不会向好的方向发展" },
        { value: 3, key: "4", label: "我觉得未来毫无希望，只会越来越糟" }
      ]
    },
    {
      id: "bdi3", scale: "BDI-II", tag: "失败感", text: "既往失败感",
      options: [
        { value: 0, key: "1", label: "我不觉得自己是一个失败者" },
        { value: 1, key: "2", label: "我失败的次数比应有的多" },
        { value: 2, key: "3", label: "回首往事，我看到的是一连串的失败" },
        { value: 3, key: "4", label: "我觉得自己作为一个人是彻底失败的" }
      ]
    },
    {
      id: "bdi4", scale: "BDI-II", tag: "快感丧失", text: "丧失愉悦感",
      options: [
        { value: 0, key: "1", label: "我从以前喜欢的事物中仍能获得同样多的快乐" },
        { value: 1, key: "2", label: "我不再像以前那样享受事物了" },
        { value: 2, key: "3", label: "我从以前喜欢的事物中只能得到极少快乐" },
        { value: 3, key: "4", label: "我从以前喜欢的事物中完全得不到任何快乐" }
      ]
    },
    {
      id: "bdi5", scale: "BDI-II", tag: "内疚感", text: "内疚感",
      options: [
        { value: 0, key: "1", label: "我不觉得有什么特别内疚的地方" },
        { value: 1, key: "2", label: "我对自己做过或没做的很多事感到内疚" },
        { value: 2, key: "3", label: "我大部分时间都感到非常内疚" },
        { value: 3, key: "4", label: "我每时每刻都感到内疚" }
      ]
    },
    {
      id: "bdi6", scale: "BDI-II", tag: "受惩罚感", text: "惩罚感",
      options: [
        { value: 0, key: "1", label: "我不觉得自己正在受到惩罚" },
        { value: 1, key: "2", label: "我觉得自己可能会受到惩罚" },
        { value: 2, key: "3", label: "我预期自己将会受到惩罚" },
        { value: 3, key: "4", label: "我觉得自己正在遭受惩罚" }
      ]
    },
    {
      id: "bdi7", scale: "BDI-II", tag: "自我厌恶", text: "自我厌恶",
      options: [
        { value: 0, key: "1", label: "我对自己的看法和以往一样" },
        { value: 1, key: "2", label: "我对自己失去了信心" },
        { value: 2, key: "3", label: "我对自己感到失望" },
        { value: 3, key: "4", label: "我讨厌自己" }
      ]
    },
    {
      id: "bdi8", scale: "BDI-II", tag: "自我批评", text: "自我批评",
      options: [
        { value: 0, key: "1", label: "我并不比平时更责备或批评自己" },
        { value: 1, key: "2", label: "我比过去更苛求自己" },
        { value: 2, key: "3", label: "我为自己所有的过失而批评自己" },
        { value: 3, key: "4", label: "我把所有发生的不幸都归咎于自己" }
      ]
    },
    {
      id: "bdi9", scale: "BDI-II", tag: "安全警示项", text: "自杀想法或愿望", safetyItem: true,
      options: [
        { value: 0, key: "1", label: "我没有任何伤害或结束自己生命的想法" },
        { value: 1, key: "2", label: "我有过自杀的想法，但不会去实施" },
        { value: 2, key: "3", label: "我很想结束自己的生命" },
        { value: 3, key: "4", label: "如果有机会我就会自杀" }
      ]
    },
    {
      id: "bdi10", scale: "BDI-II", tag: "哭泣", text: "哭泣",
      options: [
        { value: 0, key: "1", label: "我并不比平常哭得更多" },
        { value: 1, key: "2", label: "我现在比过去哭得更多" },
        { value: 2, key: "3", label: "我现在为了每一点小事都会哭" },
        { value: 3, key: "4", label: "我很想哭，但已哭不出来" }
      ]
    },
    {
      id: "bdi11", scale: "BDI-II", tag: "激越", text: "激越与烦躁不安",
      options: [
        { value: 0, key: "1", label: "我并不比平时更感到烦躁或坐立不安" },
        { value: 1, key: "2", label: "我比平时更容易感到烦躁或坐立不安" },
        { value: 2, key: "3", label: "我非常烦躁不安，很难安静下来" },
        { value: 3, key: "4", label: "我极度坐立不安，必须不停走动或做些什么" }
      ]
    },
    {
      id: "bdi12", scale: "BDI-II", tag: "丧失兴趣", text: "丧失兴趣",
      options: [
        { value: 0, key: "1", label: "我对他人或日常活动没有失去兴趣" },
        { value: 1, key: "2", label: "我对他人或事物的兴趣比过去减少了" },
        { value: 2, key: "3", label: "我对他人或事物失去了大部分兴趣" },
        { value: 3, key: "4", label: "我很难对任何事情产生兴趣" }
      ]
    },
    {
      id: "bdi13", scale: "BDI-II", tag: "犹豫不决", text: "做决定困难",
      options: [
        { value: 0, key: "1", label: "我做决定像以往一样顺利" },
        { value: 1, key: "2", label: "我发现做决定比平时更困难了" },
        { value: 2, key: "3", label: "我做决定比过去困难得多" },
        { value: 3, key: "4", label: "我对做任何决定都感到极其困难" }
      ]
    },
    {
      id: "bdi14", scale: "BDI-II", tag: "无价值感", text: "无价值感",
      options: [
        { value: 0, key: "1", label: "我不认为自己没有价值" },
        { value: 1, key: "2", label: "我不认为自己像过去那样有价值或有用" },
        { value: 2, key: "3", label: "与别人相比，我觉得自己更没有价值" },
        { value: 3, key: "4", label: "我觉得自己完全毫无价值" }
      ]
    },
    {
      id: "bdi15", scale: "BDI-II", tag: "精力丧失", text: "精力变化",
      options: [
        { value: 0, key: "1", label: "我的精力和以往一样充沛" },
        { value: 1, key: "2", label: "我的精力不如以往充沛" },
        { value: 2, key: "3", label: "我的精力很少，不足以做太多事情" },
        { value: 3, key: "4", label: "我没有精力做任何事情" }
      ]
    },
    {
      id: "bdi16", scale: "BDI-II", tag: "睡眠改变", text: "睡眠习惯改变",
      options: [
        { value: 0, key: "1", label: "我的睡眠习惯没有任何改变" },
        { value: 1, key: "2", label: "我睡得比平时稍多或稍少" },
        { value: 2, key: "3", label: "我睡得比平时多很多或少很多" },
        { value: 3, key: "4", label: "我几乎整天都在睡，或比平时早醒1–2小时且无法再睡" }
      ]
    },
    {
      id: "bdi17", scale: "BDI-II", tag: "易激惹", text: "易激惹",
      options: [
        { value: 0, key: "1", label: "我并不比平时更易怒" },
        { value: 1, key: "2", label: "我比平时更容易发脾气或心烦" },
        { value: 2, key: "3", label: "我比平时容易怒得多" },
        { value: 3, key: "4", label: "我一直处于易怒状态" }
      ]
    },
    {
      id: "bdi18", scale: "BDI-II", tag: "食欲改变", text: "食欲改变",
      options: [
        { value: 0, key: "1", label: "我的食欲没有任何改变" },
        { value: 1, key: "2", label: "我的食欲比平时稍差或稍强" },
        { value: 2, key: "3", label: "我的食欲比平时差很多或强很多" },
        { value: 3, key: "4", label: "我完全没有食欲，或一直渴望吃东西" }
      ]
    },
    {
      id: "bdi19", scale: "BDI-II", tag: "注意力", text: "注意力集中困难",
      options: [
        { value: 0, key: "1", label: "我能像以往一样集中注意力" },
        { value: 1, key: "2", label: "我不能像以往那样很好地集中注意力" },
        { value: 2, key: "3", label: "我很难长时间把注意力集中到任何事物上" },
        { value: 3, key: "4", label: "我发现自己根本无法集中注意力" }
      ]
    },
    {
      id: "bdi20", scale: "BDI-II", tag: "疲乏", text: "疲倦或乏力",
      options: [
        { value: 0, key: "1", label: "我并不比平时更容易疲倦或乏力" },
        { value: 1, key: "2", label: "我比平时更容易感到疲倦或乏力" },
        { value: 2, key: "3", label: "因为过于疲倦乏力，过去常做的许多事现在都做不了" },
        { value: 3, key: "4", label: "因为极度疲倦乏力，过去常做的几乎所有事现在都做不了" }
      ]
    },
    {
      id: "bdi21", scale: "BDI-II", tag: "性兴趣", text: "对性的兴趣丧失",
      options: [
        { value: 0, key: "1", label: "我最近对性的兴趣没有明显改变" },
        { value: 1, key: "2", label: "我对性的兴趣比过去减弱了" },
        { value: 2, key: "3", label: "我现在对性的兴趣减弱了很多" },
        { value: 3, key: "4", label: "我对性完全失去了兴趣" }
      ]
    }
  ];

  // BAI: 21 somatic & subjective anxiety items
  const BAI_QUESTIONS = [
    { id: "bai1", scale: "BAI", tag: "感觉异常", text: "麻木或刺痛感" },
    { id: "bai2", scale: "BAI", tag: "发热感", text: "感到阵阵发热" },
    { id: "bai3", scale: "BAI", tag: "腿部发抖", text: "腿部发抖或发软" },
    { id: "bai4", scale: "BAI", tag: "放松困难", text: "不能放松" },
    { id: "bai5", scale: "BAI", tag: "灾难化担忧", text: "害怕最坏的事情发生" },
    { id: "bai6", scale: "BAI", tag: "头晕感", text: "头晕或头昏眼花" },
    { id: "bai7", scale: "BAI", tag: "心悸", text: "心悸或心跳加快" },
    { id: "bai8", scale: "BAI", tag: "不稳感", text: "站立不稳感" },
    { id: "bai9", scale: "BAI", tag: "惊恐", text: "感到惊恐或受到惊吓" },
    { id: "bai10", scale: "BAI", tag: "神经紧张", text: "神经紧张、紧绷" },
    { id: "bai11", scale: "BAI", tag: "窒息感", text: "窒息感（觉得喉咙被卡住或透不过气）" },
    { id: "bai12", scale: "BAI", tag: "手发抖", text: "手发抖" },
    { id: "bai13", scale: "BAI", tag: "全身发抖", text: "发抖或摇晃" },
    { id: "bai14", scale: "BAI", tag: "失控恐惧", text: "害怕失去控制" },
    { id: "bai15", scale: "BAI", tag: "呼吸困难", text: "呼吸困难" },
    { id: "bai16", scale: "BAI", tag: "濒死恐惧", text: "害怕死去" },
    { id: "bai17", scale: "BAI", tag: "受惊吓", text: "心里感到害怕或恐慌" },
    { id: "bai18", scale: "BAI", tag: "消化不适", text: "消化不良或腹部不适" },
    { id: "bai19", scale: "BAI", tag: "昏厥感", text: "昏厥或快要晕倒的感觉" },
    { id: "bai20", scale: "BAI", tag: "脸红", text: "脸红发烫" },
    { id: "bai21", scale: "BAI", tag: "出汗", text: "出汗（并非因天气炎热所致）" }
  ];

  // DASS-21: Depression (D), Anxiety (A), Stress (S)
  const DASS21_QUESTIONS = [
    { id: "dass1", scale: "DASS-21", subscale: "S", tag: "压力·难平静", text: "我觉得很难让自己安静下来" },
    { id: "dass2", scale: "DASS-21", subscale: "A", tag: "焦虑·口干", text: "我感到口干舌燥" },
    { id: "dass3", scale: "DASS-21", subscale: "D", tag: "抑郁·缺乏愉快", text: "我好像一点都没有感觉到任何愉快、舒畅" },
    { id: "dass4", scale: "DASS-21", subscale: "A", tag: "焦虑·呼吸困难", text: "我感到呼吸困难（例如，气喘或透不过气来）" },
    { id: "dass5", scale: "DASS-21", subscale: "D", tag: "抑郁·动力不足", text: "我感到很难主动去开始做事情" },
    { id: "dass6", scale: "DASS-21", subscale: "S", tag: "压力·过度反应", text: "我对事情往往做出过敏反应" },
    { id: "dass7", scale: "DASS-21", subscale: "A", tag: "焦虑·颤抖", text: "我感到颤抖（例如，手抖）" },
    { id: "dass8", scale: "DASS-21", subscale: "S", tag: "压力·精力消耗", text: "我觉得自己消耗了很多精力" },
    { id: "dass9", scale: "DASS-21", subscale: "A", tag: "焦虑·场合担忧", text: "我担心一些令自己恐慌或出丑的场合" },
    { id: "dass10", scale: "DASS-21", subscale: "D", tag: "抑郁·缺乏期盼", text: "我觉得自己对不久的将来没有什么可期盼的" },
    { id: "dass11", scale: "DASS-21", subscale: "S", tag: "压力·忐忑不安", text: "我感到忐忑不安" },
    { id: "dass12", scale: "DASS-21", subscale: "S", tag: "压力·放松困难", text: "我感到很难放松下来" },
    { id: "dass13", scale: "DASS-21", subscale: "D", tag: "抑郁·忧郁沮丧", text: "我感到忧郁沮丧" },
    { id: "dass14", scale: "DASS-21", subscale: "S", tag: "压力·缺乏耐心", text: "我无法容忍任何阻碍我继续工作的事情" },
    { id: "dass15", scale: "DASS-21", subscale: "A", tag: "焦虑·恐慌感", text: "我感到快要崩溃（恐慌）了" },
    { id: "dass16", scale: "DASS-21", subscale: "D", tag: "抑郁·缺乏热情", text: "我对任何事情都不能产生热情" },
    { id: "dass17", scale: "DASS-21", subscale: "D", tag: "抑郁·低价值感", text: "我觉得自己作为一个人不怎么有价值" },
    { id: "dass18", scale: "DASS-21", subscale: "S", tag: "压力·易被触怒", text: "我发觉自己很容易被触怒" },
    { id: "dass19", scale: "DASS-21", subscale: "A", tag: "焦虑·心跳异常", text: "即使在没有明显体力活动时，我也感到心率不齐或心跳加快" },
    { id: "dass20", scale: "DASS-21", subscale: "A", tag: "焦虑·无故害怕", text: "我无缘无故地感到害怕" },
    { id: "dass21", scale: "DASS-21", subscale: "D", tag: "安全警示项", text: "我感到生命毫无意义", safetyItem: true }
  ];

  // SCL-90: 90 items mapped to 10 standard factors
  const SCL90_TEXTS = [
    "头痛", "神经过敏，心中不踏实", "头脑中有不必要的想法或字句盘旋", "头晕或昏倒", "对异性的兴趣减退",
    "对旁人责备求全", "感到别人能控制您的思想", "责怪别人制造麻烦", "忘性大", "担心自己的衣饰整齐及仪态的端正",
    "容易烦恼和激动", "胸痛", "害怕空旷的场所或街道", "感到自己的精力下降，活动减慢", "想结束自己的生命",
    "听到旁人听不到的声音", "发抖", "感到大多数人都不可信任", "胃口不好", "容易哭泣",
    "同异性相处时感到害羞不自在", "感到受骗、中了圈套或有人想抓住您", "无缘无故地突然感到害怕", "自己不能控制地大发脾气", "怕单独出门",
    "经常责怪自己", "腰痛", "感到难以完成任务", "感到孤独", "感到苦闷",
    "过分担忧", "对事物不感兴趣", "感到害怕", "您的感情容易受到伤害", "旁人能知道您的私下想法",
    "感到别人不理解您、不同情您", "感到人们对您不友好，不喜欢您", "做事必须做得很慢以保证做得正确", "心跳得很厉害", "恶心或胃部不舒服",
    "感到比不上他人", "肌肉酸痛", "感到有人在监视您、谈论您", "难以入睡", "做事必须反复检查",
    "难以作出决定", "怕乘电车、公共汽车、地铁或火车", "呼吸有困难", "一阵阵发冷或发热", "因为感到害怕而避开某些东西、场合或活动",
    "脑子变空了", "身体发麻或刺痛", "喉咙有梗塞感", "感到前途没有希望", "不能集中注意力",
    "感到身体的某一部分软弱无力", "感到紧张或容易紧张", "感到手或脚发重", "想到死亡的事", "吃得太多",
    "当别人看着您或谈论您时感到不自在", "有一些不属于您自己的想法", "有想打人或伤害他人的冲动", "醒得太早", "必须反复洗手、点数或触摸某些东西",
    "睡得不稳不深", "有想摔坏或破坏东西的冲动", "有一些别人没有的想法或念头", "对着别人时感到很自在不自然（感到局促不安）", "在商店或电影院等人多的地方感到不自在",
    "感到任何事情都很困难", "一阵阵恐惧或惊恐", "感到在公共场合吃东西很不舒服", "经常与人争论", "单独一人时神经很紧张",
    "别人对您的成绩没有作出恰当的评价", "即使和别人在一起也感到孤单", "感到坐立不安心神不定", "感到自己没有什么价值", "感到熟悉的东西变成陌生或不像是真的",
    "大叫或摔东西", "害怕会在公共场合昏倒", "感到别人想占您的便宜", "为一些有关性的想法而很苦恼", "您认为应该因为自己的过错而受到惩罚",
    "感到要很快把事情做完", "感到自己的身体有严重问题", "从未感到和其他人很亲近", "感到自己有罪", "感到自己的脑子有毛病"
  ];

  const SCL90_FACTORS = [
    { key: "som", name: "躯体化", items: [1, 4, 12, 27, 40, 42, 48, 49, 52, 53, 56, 58] },
    { key: "obs", name: "强迫症状", items: [3, 9, 10, 28, 38, 45, 46, 51, 55, 65] },
    { key: "int", name: "人际关系敏感", items: [6, 21, 34, 36, 37, 41, 61, 69, 73] },
    { key: "dep", name: "抑郁", items: [5, 14, 15, 20, 22, 26, 29, 30, 31, 32, 54, 71, 79] },
    { key: "anx", name: "焦虑", items: [2, 17, 23, 33, 39, 57, 72, 78, 80, 86] },
    { key: "hos", name: "敌对", items: [11, 24, 63, 67, 74, 81] },
    { key: "pho", name: "恐怖", items: [13, 25, 47, 50, 70, 75, 82] },
    { key: "par", name: "偏执", items: [8, 18, 43, 68, 76, 83] },
    { key: "psy", name: "精神病性", items: [7, 16, 35, 62, 77, 84, 85, 87, 88, 90] },
    { key: "oth", name: "其他（睡眠饮食）", items: [19, 44, 59, 60, 64, 66, 89] }
  ];

  const SCL90_ITEM_FACTOR_MAP = {};
  SCL90_FACTORS.forEach((f) => {
    f.items.forEach((num) => {
      SCL90_ITEM_FACTOR_MAP[num] = f.name;
    });
  });

  const SCL90_QUESTIONS = SCL90_TEXTS.map((text, idx) => {
    const num = idx + 1;
    return {
      id: `scl${num}`,
      num,
      scale: "SCL-90",
      tag: SCL90_ITEM_FACTOR_MAP[num] || "综合症状",
      text,
      safetyItem: num === 15
    };
  });

  // ==================== CATALOG DEFINITIONS ====================
  const SELF_RATING_ASSESSMENTS = [
    {
      id: "phq_gad",
      category: "intl_brief",
      badge: "首次必选 · 最推荐",
      recommended: true,
      name: "PHQ-9 + GAD-7 联合快速筛查",
      shortName: "PHQ-9 + GAD-7",
      duration: "约 3 分钟 · 16 题",
      timeframe: "在过去的两周里，您有多少时间受到以下任何问题的困扰？",
      summary: "国际基层医疗与精神科最通用的黄金初筛组合，一次完成抑郁与焦虑双维度评估。",
      includesImpact: true,
      scales: ["PHQ-9", "GAD-7"]
    },
    {
      id: "phq9",
      category: "intl_brief",
      badge: "国际简版 · 抑郁",
      name: "PHQ-9 患者健康问卷",
      shortName: "PHQ-9",
      duration: "约 2 分钟 · 9 题",
      timeframe: "在过去的两周里，您有多少时间受到以下任何问题的困扰？",
      summary: "仅 9 题即可灵敏筛查抑郁情绪、睡眠与精力状况，计分直观。",
      includesImpact: true,
      scales: ["PHQ-9"]
    },
    {
      id: "gad7",
      category: "intl_brief",
      badge: "国际简版 · 焦虑",
      name: "GAD-7 广泛性焦虑障碍量表",
      shortName: "GAD-7",
      duration: "约 1.5 分钟 · 7 题",
      timeframe: "在过去的两周里，您有多少时间受到以下任何问题的困扰？",
      summary: "国际标准焦虑初筛工具，重点捕捉控制不住的担忧、紧张感与难以放松。",
      includesImpact: true,
      scales: ["GAD-7"]
    },
    {
      id: "sds_sas",
      category: "cn_hospital",
      badge: "医院常见组合",
      name: "SDS + SAS 医院常规联合测评",
      shortName: "SDS + SAS",
      duration: "约 6 分钟 · 40 题",
      timeframe: "请根据您最近一周内的实际感受选择最符合的频次（系统会自动处理反向计分与 1.25× 标准分换算）：",
      summary: "国内综合医院心理科与体检中心最常搭配使用的 Zung 氏量表组合。",
      includesImpact: false,
      scales: ["SDS", "SAS"]
    },
    {
      id: "sds",
      category: "cn_hospital",
      badge: "Zung 氏标准分",
      name: "SDS 抑郁自评量表",
      shortName: "SDS",
      duration: "约 3 分钟 · 20 题",
      timeframe: "请根据您最近一周内的实际感受作答（含 10 题反向计分，自动换算标准分）：",
      summary: "国内医院心理科使用极广，标准分 53 分以上提示有抑郁倾向。",
      includesImpact: false,
      scales: ["SDS"]
    },
    {
      id: "sas",
      category: "cn_hospital",
      badge: "Zung 氏标准分",
      name: "SAS 焦虑自评量表",
      shortName: "SAS",
      duration: "约 3 分钟 · 20 题",
      timeframe: "请根据您最近一周内的实际感受作答（含 5 题反向计分，自动换算标准分）：",
      summary: "对心慌、手抖、出汗、胃部不适等躯体化焦虑症状捕捉较敏感，50 分以上提示焦虑倾向。",
      includesImpact: false,
      scales: ["SAS"]
    },
    {
      id: "bdi2",
      category: "cbt_authority",
      badge: "认知权威 · 抑郁",
      name: "BDI-II 贝克抑郁自评量表第二版",
      shortName: "BDI-II",
      duration: "约 5 分钟 · 21 题",
      timeframe: "请仔细阅读每组陈述，选出最能描述您在过去两周（包括今天）真实感受的一项：",
      summary: "由认知疗法创始人 Aaron Beck 编制，深入评估自我批评、无价值感与悲观预期等认知变化。",
      includesImpact: false,
      scales: ["BDI-II"]
    },
    {
      id: "bai",
      category: "cbt_authority",
      badge: "认知权威 · 焦虑",
      name: "BAI 贝克焦虑量表",
      shortName: "BAI",
      duration: "约 4 分钟 · 21 题",
      timeframe: "在过去一周内（包括今天），下列症状对您造成烦扰的程度有多大？",
      summary: "重点区分焦虑与抑郁的重叠部分，侧重评估主观恐惧感与心悸、发抖等生理唤醒症状。",
      includesImpact: false,
      scales: ["BAI"]
    },
    {
      id: "dass21",
      category: "multi_dim",
      badge: "三维度 · 高效",
      name: "DASS-21 抑郁-焦虑-压力量表简版",
      shortName: "DASS-21",
      duration: "约 4 分钟 · 21 题",
      timeframe: "请回想您过去一周的感受，选择最符合您情况的描述（分量表自动乘 2 换算）：",
      summary: "一次测试同时得出抑郁、焦虑、压力三个独立维度得分，广泛用于高校与职场压力评估。",
      includesImpact: false,
      scales: ["DASS-21"]
    },
    {
      id: "scl90",
      category: "multi_dim",
      badge: "全面摸排 · 90题",
      name: "SCL-90 症状自评量表",
      shortName: "SCL-90",
      duration: "约 12 分钟 · 90 题",
      timeframe: "请回想您最近一星期以来的实际感觉，评估以下问题对您的影响程度：",
      summary: "涵盖躯体化、强迫、人际敏感、抑郁、焦虑等 10 个因子，适合全面摸排近期心理状态。",
      caution: "提示：SCL-90 题目较多且包含部分重性精神症状条目，普通人情绪波动时自测容易出现多项指标偏高，请理性看待并结合专业人员解读。",
      includesImpact: false,
      scales: ["SCL-90"]
    }
  ];

  // ==================== CLINICIAN-RATED REFERENCE SCALES ====================
  const CLINICIAN_SCALES = [
    {
      id: "hamd",
      badge: "临床他评 · 金标准",
      name: "HAMD 汉密尔顿抑郁量表",
      versions: "常见 17 项版 / 24 项版",
      purpose: "由精神科医生结合面谈交流与外在行为观察综合打分，是评估抑郁状态及病情严重程度最经典的“金标准”他评工具。",
      whyNotSelfTest: "HAMD 包含对患者表情、言语迟滞、激越动作、自知力等客观临床体征的医生判断条目，必须由受过培训的临床专业人员通过半结构化访谈完成。",
      scoringGuide: "HAMD-17 总分参考：< 7 分正常，7–17 分轻度，18–24 分中度，> 24 分重度抑郁。",
      dimensions: [
        "1. 抑郁情绪（悲伤、绝望、无助感）",
        "2. 有罪感（自责、觉得拖累他人）",
        "3. 自杀意念与行为风险",
        "4. 入睡困难（早期失眠）",
        "5. 睡眠不深（中期失眠）",
        "6. 早醒（末期失眠）",
        "7. 工作与兴趣减退",
        "8. 迟缓（思维、言语及动作变慢，医生观察）",
        "9. 激越（坐立不安、搓手等，医生观察）",
        "10. 精神性焦虑",
        "11. 躯体性焦虑（口干、胃肠不适、心悸等）",
        "12. 胃肠道症状（食欲减退）",
        "13. 全身躯体症状（四肢沉重、乏力）",
        "14. 性症状（性欲减退、月经紊乱）",
        "15. 疑病观念",
        "16. 体重减轻",
        "17. 自知力（由医生评估对自身病情的认识）"
      ]
    },
    {
      id: "hama",
      badge: "临床他评 · 14项",
      name: "HAMA 汉密尔顿焦虑量表",
      versions: "14 项标准临床版本",
      purpose: "临床诊断焦虑障碍及评估抗焦虑药物或心理治疗疗效的核心他评工具，分为“精神性焦虑”与“躯体性焦虑”两大因子。",
      whyNotSelfTest: "除患者主诉外，第 14 项“会谈时行为表现”（如坐立不安、震颤、叹气、面色苍白等）需由医生在面诊现场直接观察评分。",
      scoringGuide: "总分 0–56 分：< 7 分无焦虑，7–13 分可能有焦虑，14–20 分肯定有焦虑，21–28 分明显焦虑，≥ 29 分严重焦虑。",
      dimensions: [
        "【精神性焦虑】1. 焦虑心境（担忧、预感不幸）",
        "【精神性焦虑】2. 紧张（易疲劳、易哭、发抖）",
        "【精神性焦虑】3. 害怕（怕黑、怕陌生人、怕单独）",
        "【精神性焦虑】4. 失眠",
        "【精神性焦虑】5. 认知功能（注意力不集中、记忆力差）",
        "【精神性焦虑】6. 抑郁心境（兴趣丧失、早醒）",
        "【精神性焦虑】14. 会谈时行为表现（医生客观观察）",
        "【躯体性焦虑】7. 躯体性焦虑-肌肉系统（疼痛、僵硬）",
        "【躯体性焦虑】8. 躯体性焦虑-感觉系统（耳鸣、视物模糊）",
        "【躯体性焦虑】9. 心血管系统症状（心动过速、胸痛）",
        "【躯体性焦虑】10. 呼吸系统症状（胸闷、窒息感）",
        "【躯体性焦虑】11. 胃肠道症状（吞咽困难、腹胀、恶心）",
        "【躯体性焦虑】12. 生殖泌尿系统症状（尿频、尿急）",
        "【躯体性焦虑】13. 植物神经系统症状（口干、潮红、多汗）"
      ]
    },
    {
      id: "madrs",
      badge: "临床他评 · 10项",
      name: "MADRS 蒙哥马利-艾斯伯格抑郁评定量表",
      versions: "10 项（每项 0–6 分，总分 0–60 分）",
      purpose: "对抑郁核心情绪的细微变化敏感度极高，临床上常用于连续追踪抗抑郁药物或心理治疗前后的症状改善程度。",
      whyNotSelfTest: "量表首项即区分“可观察到的悲伤（由医生目测表情与姿态）”与“患者自述的悲伤”，需通过临床访谈精确锚定 0–6 分的 7 个等级。",
      scoringGuide: "总分 0–60 分：0–6 分症状缓解/正常，7–19 分轻度，20–34 分中度，≥ 35 分重度抑郁。",
      dimensions: [
        "1. 观察到的悲伤（外显表情、语气与姿态流露的沮丧）",
        "2. 自述的悲伤（主观感受到的低落与无助）",
        "3. 内心紧张（坐立不安、恐慌或说不出的焦躁）",
        "4. 睡眠减少（睡眠时长或深度较正常状态下降）",
        "5. 食欲减退",
        "6. 注意力集中困难",
        "7. 懒散/怠惰（启动日常活动困难、行动迟缓）",
        "8. 情感迟钝（对环境或亲友失去情绪共鸣与体验感）",
        "9. 悲观想法（内疚、自卑、悔恨与绝望信念）",
        "10. 自杀念头（生不如死的感觉或自杀计划）"
      ]
    }
  ];

  window.CLINICAL_SCALES = {
    OPTION_SETS,
    PHQ9_QUESTIONS,
    GAD7_QUESTIONS,
    SDS_QUESTIONS,
    SAS_QUESTIONS,
    BDI2_QUESTIONS,
    BAI_QUESTIONS,
    DASS21_QUESTIONS,
    SCL90_QUESTIONS,
    SCL90_FACTORS,
    SELF_RATING_ASSESSMENTS,
    CLINICIAN_SCALES
  };
})();
