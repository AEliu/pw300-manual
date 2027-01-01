/* PW300 智能真空包装机 · 单一数据源 */
window.PW300_MANUAL = (() => {
  const IMG_BASE = "manuals/pw300/images/";

  const images = {
    overview: IMG_BASE + "product-overview.jpg",
    structure: IMG_BASE + "structure.jpg",
    filterCup: IMG_BASE + "filter-cup.jpg",
    nozzleDisassembly: IMG_BASE + "nozzle-disassembly.jpg",
    flatNozzle: IMG_BASE + "mode-flat-nozzle.jpg",
    texturedChamber: IMG_BASE + "mode-textured-chamber.jpg",
    canister: IMG_BASE + "mode-canister.jpg"
  };

  const meta = {
    shortMark: "PW",
    model: "PW300",
    name: "智能真空包装机",
    subtitle: "感谢您选购本产品。使用前请仔细阅读本说明书，并妥善保管以备日后参考。",
    maker: "东莞市益健包装机械有限公司",
    dimensions: "400 × 200 × 105 (mm)",
    powerNote: "本机额定电压为 220V~ / 50Hz，请在符合额定规格的电源环境下使用。",
    disclaimer: "图示仅供参考，产品外观与细节以实物为准。",
    structureCaption: "图示状态：上盖打开、抽气嘴伸出（编号 1–13 对应下表部件）",
    maintIntro: "定期清理过滤杯与抽气嘴，闲置时保持上盖开锁状态，可有效延长使用寿命。",
    highlights: [
      ["额定电源", "220V~ / 50Hz"],
      ["额定功率", "250W"],
      ["真空度", "-70~-80KPa"],
      ["封口规格", "6×300mm"]
    ]
  };

  const parts = [
    { id: 1, name: "上密封棉", group: "上盖组件", desc: "合盖后与下密封棉紧密贴合，确保真空室密封。", x: 32, y: 26 },
    { id: 2, name: "海绵条", group: "上盖组件", desc: "合盖后与下硅胶条配合压紧袋口。", x: 43, y: 17 },
    { id: 3, name: "密封硅胶条", group: "上盖组件", desc: "与发热丝压合接触，实现高温热熔封口。", x: 56, y: 14 },
    { id: 4, name: "上盖", group: "上盖组件", desc: "与机身锁紧以压平并固定袋口；闲置时应保持开锁状态存放。", x: 68, y: 10 },
    { id: 5, name: "锁扣", group: "上盖组件", desc: "抽真空及封口前，请务必将左右两侧锁扣扣紧。", x: 75, y: 16 },
    { id: 6, name: "割刀", group: "机身组件", desc: "用于裁切真空袋或卷袋。", x: 50, y: 49 },
    { id: 7, name: "真空室", group: "机身组件", desc: "纹路袋与米砖袋抽真空时，袋口需平置于此区域内。", x: 64, y: 69 },
    { id: 8, name: "开盖按钮", group: "机身组件", desc: "工作结束后，同时按压左右两侧开盖按钮解锁并打开上盖。", x: 23, y: 84 },
    { id: 9, name: "下密封棉", group: "机身组件", desc: "合盖后与上密封棉紧密贴合，确保真空室密封。", x: 36, y: 74 },
    { id: 10, name: "高温胶布", group: "机身组件", desc: "下方装有发热丝，封口时隔热保护并熔接袋口。", x: 44, y: 82 },
    { id: 11, name: "抽气嘴", group: "机身组件", desc: "伸入平面袋袋口抽取袋内空气；属易损件，堵塞时需拆下清洁。", x: 56, y: 81 },
    { id: 12, name: "功能面板", group: "控制区域", desc: "集成了封口时间调节、袋型模式选择、启动/停止及气嘴进出/封口按键。", x: 54, y: 58 },
    { id: 13, name: "下硅胶条", group: "机身组件", desc: "与上盖海绵条配合压紧袋口。", x: 71, y: 77 }
  ];

  const modes = [
    {
      id: "seal-only",
      title: "单封口",
      page: "单封口模式",
      summary: "仅需封口无需抽真空时使用；各类袋型均可在平面袋模式下完成单封口。",
      simConfig: { mode: "flat", time: 4, nozzle: false, moisture: "dry" },
      diagram: images.texturedChamber,
      diagramCap: "保持气嘴收回，将袋口平铺在高温胶布上",
      warning: "",
      steps: [
        "按「平面袋」键选择平面袋模式，并根据袋子厚薄与材质调节封口时间，一般建议设为 4 秒或 5 秒。",
        "打开上盖，气嘴不伸出状态下，将袋口平铺在高温胶布上。",
        "合上上盖，双手向下压上盖两端，将左右锁扣锁上，使上盖与中壳锁紧。",
        "按「启动/停止」键，机器开始倒计时加热封口。",
        "听到“滴滴”提示音后，双手同时按压左右两侧开盖按钮解锁，抬起上盖取出包装袋。"
      ]
    },
    {
      id: "flat-vacuum",
      title: "平面袋真空封口",
      page: "平面袋模式",
      summary: "适用于平面真空袋。抽真空前需伸出抽气嘴，抽气完成后按封口键收嘴并封口。",
      simConfig: { mode: "flat", time: 4, nozzle: true, moisture: "dry" },
      diagram: images.flatNozzle,
      diagramCap: "袋口套在伸出的抽气嘴上拉平，袋内物品推近气嘴以防袋面贴死",
      warning: "抽真空完成后，必须按一下「封口」键使气嘴退回并触发封口，否则机器不会自动封口。",
      note: "本机带记忆功能：本次真空包装完成并打开上盖后，抽气嘴会自动伸出，便于下次使用。",
      steps: [
        "按「平面袋」键选择平面袋模式，并根据袋子厚薄与材质调节封口时间，一般建议设为 4 秒或 5 秒。",
        "按「气嘴进出」键，使气嘴伸出。",
        "将真空袋套在气嘴上，然后将袋口拉平放好。",
        "合上上盖，双手向下压上盖两端，将左右锁扣锁上，使上盖与中壳锁紧。",
        "将袋内物品尽量推近气嘴，防止抽气时袋口上下两面贴合阻断气流，导致抽不紧或无法抽气。",
        "按「启动/停止」键，开始抽真空。",
        "抽真空至理想程度后，按一下「封口」键，气嘴将自动收回并开始封口。",
        "听到“滴滴”提示音后，双手同时按压左右两侧开盖按钮解锁，抬起上盖取出包装袋。"
      ]
    },
    {
      id: "textured-vacuum",
      title: "纹路袋真空封口",
      page: "纹路袋模式",
      summary: "适用于纹路真空袋。可根据食材干湿切换模式，抽至设定真空度后自动封口。",
      simConfig: { mode: "textured", time: 4, nozzle: false, moisture: "dry" },
      diagram: images.texturedChamber,
      diagramCap: "纹路袋袋口平放真空室内；湿性封口时纹路面朝下、光滑面朝上",
      warning: "湿性真空包装前请先倒掉多余水份，以免液体过多影响封口效果。",
      note: "包装面包等易碎柔性物品时，可反复按「启动/停止」键点动调节真空度，满意后按「封口」键完成封口。",
      steps: [
        "按「纹路袋」键，依据物品是否含水选择干性或湿性，并调节封口时间（一般建议设为 4 秒或 5 秒）。",
        "将纹路袋袋口平放在真空室内；若为湿性封口，请将有纹路的一面朝下、光滑的一面朝上放置。",
        "合上上盖，双手向下压上盖两端，将左右锁扣锁上，使上盖与中壳锁紧。",
        "按「启动/停止」键开始抽真空。如需提前封口可随时按「封口」键，否则将在达到设定真空度后自动封口。",
        "听到“滴滴”提示音后，双手同时按压左右两侧开盖按钮解锁，抬起上盖取出包装袋。"
      ]
    },
    {
      id: "rice-vacuum",
      title: "米砖袋真空封口",
      page: "米砖袋模式",
      summary: "适用于较厚的米砖袋，建议将封口时间设为 5 秒或 6 秒。",
      simConfig: { mode: "rice", time: 5, nozzle: false, moisture: "dry" },
      diagram: images.texturedChamber,
      diagramCap: "米砖袋袋口平放在真空室内，不可越过最后面的密封海绵",
      warning: "抽真空完成后，必须按一下「封口」键才会进入封口流程，否则机器不会自动封口。",
      steps: [
        "按「米砖袋」键选择米砖袋模式，并根据袋子厚薄与材质调节封口时间，一般建议设为 5 秒或 6 秒。",
        "将米砖袋袋口平放在真空室内。",
        "合上上盖，双手向下压上盖两端，将左右锁扣锁上，使上盖与中壳锁紧。",
        "按「启动/停止」键，开始抽真空。",
        "抽真空至理想程度后，按一下「封口」键即可进入封口流程。",
        "听到“滴滴”提示音后，双手同时按压左右两侧开盖按钮解锁，抬起上盖取出包装袋。"
      ]
    },
    {
      id: "canister",
      title: "外抽真空罐",
      page: "外抽模式",
      summary: "配合另购的真空保鲜罐或保鲜盒使用。操作前请先取下过滤水杯并接好抽气软管。",
      simConfig: { mode: "flat", time: 4, nozzle: true, moisture: "dry" },
      diagram: images.canister,
      diagramCap: "取下过滤水杯后用软管连接外抽口与罐盖（OPEN 抽气 / Seal 密封）",
      warning: "真空保鲜罐/盒需另行购买；罐内食材请勿装得过满。",
      steps: [
        "取下过滤水杯。",
        "将另购的真空保鲜罐或保鲜盒盖子擦拭干净并保持干燥。",
        "将食材放入罐内（请勿装得过满），盖紧罐盖。",
        "将抽气软管两端分别插入机器外抽接口与罐盖抽气口，并将罐盖旋钮转至「开启 / OPEN」。",
        "打开上盖，切换至平面袋模式并按「气嘴进出」键伸出气嘴；合盖锁好左右锁扣后按「启动/停止」键开始抽真空。",
        "抽真空完成后，将罐盖旋钮转至「密封 / Seal」，再取下抽气软管。",
        "如需打开真空罐，将旋钮转回「开启 / OPEN」，待空气进入平衡气压后即可开启罐盖。"
      ]
    },
    {
      id: "flat-inflate",
      title: "平面袋充气封口",
      page: "平面袋充气",
      summary: "取出过滤水杯并连接抽气软管，在平面袋模式下伸出抽气嘴充气后封口。",
      simConfig: { mode: "flat", time: 4, nozzle: true, moisture: "dry" },
      diagram: images.filterCup,
      diagramCap: "先向上拔出过滤水杯并插上抽气软管，再按平面袋模式伸出气嘴套袋充气",
      warning: "充气前请先向上拔出过滤水杯，再将抽气软管插入机器接口。",
      steps: [
        "将过滤水杯取出（向上拔出过滤水杯）。",
        "将抽气软管插到机器上。",
        "控制面板上选择「平面袋」工作模式。",
        "按「气嘴进出」键将气嘴伸出。",
        "将真空袋套在气嘴上，然后将袋口拉平放好。",
        "将上盖合上锁好。",
        "按「启动/停止」键。",
        "当看到充好气后，按「封口」键进行封口。",
        "听到“滴滴”提示音后，操作完成。"
      ]
    },
    {
      id: "textured-inflate",
      title: "纹路袋充气封口",
      page: "纹路袋充气",
      summary: "取出过滤水杯并连接抽气软管，在纹路袋干性模式下充气后封口。",
      simConfig: { mode: "textured", time: 4, nozzle: false, moisture: "dry" },
      diagram: images.filterCup,
      diagramCap: "先向上拔出过滤水杯并插上抽气软管，再选择纹路袋干性模式放袋充气",
      warning: "充气前请先向上拔出过滤水杯，再将抽气软管插入机器接口。",
      steps: [
        "将过滤水杯取出（向上拔出过滤水杯）。",
        "将抽气软管插到机器上。",
        "控制面板上选择「纹路袋」干性工作模式。",
        "将袋口平放在真空室内。",
        "将上盖合上锁好。",
        "按「启动/停止」键。",
        "当看到充好气后，按「封口」键进行封口。",
        "听到“滴滴”提示音后，操作完成。"
      ]
    }
  ];

  const maintCards = [
    {
      kicker: "FILTER CUP · 过滤杯",
      title: "过滤杯取出与倾倒",
      descHtml: "请及时倒出过滤杯内的积水，水位切勿超过警戒线，以免水份被吸入真空泵导致损坏。向上拔出过滤杯，打开杯盖即可倾倒。",
      image: images.filterCup
    },
    {
      kicker: "LID STORAGE · 上盖存放",
      title: "上盖存放（开锁状态）",
      descHtml: "机器闲置时，请先收回抽气嘴，合下上盖并保持<strong>开锁状态</strong>。<strong>切勿锁紧上盖</strong>，以免海绵条长期受压变形，影响抽真空效果。",
      image: images.overview
    }
  ];

  const maintNozzle = {
    title: "气嘴清洁及更换",
    intro: "如抽气嘴堵塞导致吸力下降或无法抽真空，请拔下电源插头后按以下步骤拆洗疏通：",
    image: images.nozzleDisassembly,
    caption: "组件分解：气嘴主体 · 硅胶尾盖 · 气管 · 清洁针",
    tip: "抽气嘴属于易损件；若无法疏通或已损坏，请联系经销商购买更换。"
  };

  const maintSteps = [
    "收回抽气嘴，拔出电源插头，打开机底小盖板。",
    "勾住尾管向上提起，取出抽气嘴。",
    "拔下连接在气嘴上的气管。",
    "拔出气嘴尾部的硅胶盖。",
    "使用随附的清洁针插入气嘴内部疏通堵塞物。",
    "清洁完毕后，按拆卸相反顺序将各部件装回原位。"
  ];

  const extraSearchItems = [
    { view: "maintenance", meta: "清洁与维护 · 过滤杯", text: "过滤杯内积水要及时倒出，水位不要超过警戒线，防止吸入真空泵。" },
    { view: "maintenance", meta: "清洁与维护 · 上盖", text: "机器不用时，保持在开锁状态，禁止锁住上盖，防止海绵条长期受压变形。" }
  ];

  const safetyItems = [
    { num: 1, cat: "电源与触电", critical: true, text: "插拔电源插头时，请确保上盖处于打开的解锁状态。" },
    { num: 2, cat: "环境与使用", critical: false, text: "请勿在潮湿环境或室外使用，本产品仅限室内家用。" },
    { num: 3, cat: "电源与触电", critical: false, text: "断电时请手握插头拔出，切勿直接拉扯电源线。" },
    { num: 4, cat: "环境与使用", critical: true, text: "请远离燃气灶、烤箱及电热器等热源；包装含热汁食物时请格外注意防烫。" },
    { num: 5, cat: "儿童与监护", critical: false, text: "使用期间请看管好儿童，切勿将本机当作玩具。" },
    { num: 6, cat: "机械与维修", critical: false, text: "本机无需添加润滑油或水等任何润滑剂。" },
    { num: 7, cat: "电源与触电", critical: true, text: "为防触电，切勿将机身、电源线或插头浸入水或其他液体中；闲置或清洁前请务必拔下电源插头。" },
    { num: 8, cat: "机械与维修", critical: true, text: "若电源线、插头损坏或机器出现故障，请立即停止使用并联系售后服务，切勿自行拆修。" },
    { num: 9, cat: "电源与触电", critical: false, text: "连接电源及操作按键前，请保持双手干燥。" },
    { num: 10, cat: "儿童与监护", critical: false, text: "儿童或不熟悉操作规程的人员请勿使用，除非在负责安全的人员监护下操作。" },
    { num: 11, cat: "机械与维修", critical: true, text: "伸出抽气嘴时请注意操作，谨防金属气嘴划伤手部。" },
    { num: 12, cat: "电源与触电", critical: true, text: "为防触电，打开机底小盖板前请务必拔下电源插头。" },
    { num: 13, cat: "机械与维修", critical: true, text: "若电源软线损坏，为避免危险，必须由制造商、其维修部或具备资质的专业人员更换。" }
  ];

  const faults = [
    {
      num: 1,
      symptom: "机器无反应",
      rows: [
        { cause: "插座电源未打开", action: "打开插座电源" },
        { cause: "电源插头与插座接触不良", action: "重新插紧插头或更换其他插座" }
      ]
    },
    {
      num: 2,
      symptom: "平面袋不抽真空",
      rows: [
        { cause: "抽气嘴内部堵塞", action: "使用随附的气嘴清洁针疏通清理" },
        { cause: "气路漏气或堵塞", action: "插紧气管接头，检查气管是否有脱落或堵塞" },
        { cause: "过滤水杯盖未扣紧", action: "按紧过滤水杯盖，确保杯盖与杯身密封不漏气" },
        { cause: "袋内物品距离抽气嘴过远", action: "按停止键暂停，将物品整理并推近抽气嘴后重新启动" },
        { cause: "清洁气嘴后，气嘴接头上的硅胶盖未压紧", action: "将硅胶盖按压到位" },
        { cause: "过滤水杯与机器未装配好", action: "确保过滤水杯与机器外抽接口插好" },
        { cause: "上盖左右锁扣未锁好", action: "左右锁扣要锁好，防止袋口松动漏气" }
      ]
    },
    {
      num: 3,
      symptom: "纹路袋不抽真空",
      rows: [
        { cause: "真空袋无条纹或条纹不够深", action: "更换真空袋" },
        { cause: "密封海绵条上有异物", action: "擦拭清洁海绵条" },
        { cause: "袋子开口端放在真空室外", action: "打开上盖，检查并重新摆好袋子，确保袋口在真空室内，不可越过最后面的密封海绵" },
        { cause: "袋口有皱褶", action: "拉平真空袋，将真空袋平整地铺在海绵条上" },
        { cause: "真空袋有小孔漏气", action: "更换真空袋，需避免尖角物品刺穿真空袋" }
      ]
    },
    {
      num: 4,
      symptom: "纹路袋抽真空不封口",
      rows: [
        { cause: "袋口部分位于真空室外", action: "打开上盖，检查并将袋口重新平置于真空室内" },
        { cause: "真空袋有小孔漏气", action: "更换真空袋，需避免尖角物品刺穿真空袋" },
        { cause: "密封海绵条上有异物", action: "擦拭清洁海绵条" }
      ]
    },
    {
      num: 5,
      symptom: "封口不良",
      rows: [
        { cause: "发热丝损坏或接触不良", action: "联系检修并视情况更换" },
        { cause: "封口时间设置不当", action: "根据包装袋厚度重新合理调整封口秒数" },
        { cause: "硅胶条或高温胶布不平整、老化", action: "抚平调整；如有老化或破损请更换" },
        { cause: "袋口封口处沾有油污、水份或异物", action: "擦净袋口封口位置后重新封口" }
      ]
    },
    {
      num: 6,
      symptom: "真空包装袋子内有空气",
      rows: [
        { cause: "真空袋破损", action: "更换真空袋，避免尖角物品刺穿真空袋" },
        { cause: "食品自然发酵产气", action: "如食材已变质，请勿食用并丢弃" },
        { cause: "新鲜果蔬呼吸作用产气", action: "果蔬类真空包装后需配合冷藏保存" }
      ]
    },
    {
      num: 7,
      symptom: "真空袋融化",
      rows: [
        { cause: "封口加热时间过长", action: "适当调短封口时间" }
      ]
    }
  ];

  const specs = [
    ["产品名称", "智能真空包装机"],
    ["产品型号", "PW300"],
    ["额定电压", "220V~"],
    ["额定频率", "50Hz"],
    ["额定功率", "250W"],
    ["整机重量", "2.90kg"],
    ["真空度", "-70~-80KPa"],
    ["整机尺寸", "400×200×105(mm)"],
    ["封口规格", "6×300(mm)"]
  ];

  const quickMatrix = [
    { scene: "平面袋抽真空", panel: "平面袋", nozzle: "伸出", place: "套在抽气嘴上", time: "4–5 秒", finish: "须手动按「封口」键" },
    { scene: "纹路袋抽真空（干/湿）", panel: "纹路袋（干/湿）", nozzle: "收回", place: "真空室内（湿性纹路面朝下）", time: "4–5 秒", finish: "自动封口（可提前按封口）" },
    { scene: "米砖袋抽真空", panel: "米砖袋", nozzle: "收回", place: "真空室内（不越过海绵）", time: "5–6 秒", finish: "须手动按「封口」键" },
    { scene: "单封口（不抽气）", panel: "平面袋", nozzle: "收回", place: "平铺在高温胶布上", time: "4–5 秒", finish: "按启动键直接倒计时封口" },
    { scene: "外抽真空罐", panel: "平面袋", nozzle: "伸出", place: "拔水杯接软管连罐盖", time: "—", finish: "抽完旋钮转 Seal 后拔管" },
    { scene: "平面袋 / 纹路袋充气", panel: "平面袋 / 纹路袋干性", nozzle: "平面伸出 / 纹路收回", place: "拔水杯接软管后放袋", time: "4–5 秒", finish: "充好气按「封口」键" }
  ];

  const panelKeys = [
    { key: "数码管", desc: "待机显示设定的封口秒数（1–9 秒），封口时实时倒计时。" },
    { key: "− / + 键", desc: "增减封口加热时间；常规袋建议 4–5 秒，较厚米砖袋建议 5–6 秒。" },
    { key: "纹路袋", desc: "选择纹路袋模式，重复点按可在「干性」与「湿性」指示灯之间切换。" },
    { key: "平面袋 / 米砖袋", desc: "在「平面袋」与「米砖袋」工作模式之间切换。" },
    { key: "启动 / 停止", desc: "开始当前模式运行；运行中按下可暂停或停止（易碎品可点动控压）。" },
    { key: "气嘴进出 / 封口", desc: "待机时控制抽气嘴伸出或收回；抽真空或充气过程中按下即收嘴并封口。" }
  ];

  return {
    storageKey: "vac_manual_progress_v1",
    meta,
    images,
    parts,
    modes,
    maintCards,
    maintNozzle,
    maintSteps,
    extraSearchItems,
    safetyItems,
    faults,
    specs,
    quickMatrix,
    panelKeys
  };
})();
