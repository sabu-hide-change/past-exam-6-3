// npm install lucide-react recharts firebase
import React, { useState, useEffect, useCallback } from "react";
import { Check, X, Home, ChevronRight, AlertCircle, List, ArrowRight, Clock, Bookmark, RotateCcw } from "lucide-react";
import { initializeApp } from "firebase/app";
import { getAuth, signInAnonymously } from "firebase/auth";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";

// --- Firebase Configuration ---
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// --- Constants ---
const APP_ID = "QuizApp_001_Copyright";

// --- Question Data (ビルドエラー防止のため配列結合形式で定義) ---
const contractText1 = [
  "Y（以下「甲」という。）とX株式会社（以下「乙」という。）とは、キャラクターの絵柄作成業務の委託に関し、以下のとおり契約を締結する。",
  "第1条(委託)",
  "乙は、甲に対し、以下をテーマとするキャラクターの絵柄 (以下「本著作物」という。)の作成を委託し、甲はこれを受託した。",
  "テーマ: 乙が広告に使用するマスコットキャラクター",
  "第2条(納入)",
  "(1) 甲は乙に対し、本著作物をJPEGデータの形式により、2019年10月末日までに納入する。",
  "(2) 乙は、前項の納入を受けた後速やかに納入物を検査し、納入物が契約内容に適合しない場合や乙の企画意図に合致しない場合はその旨甲に通知し、当該通知を受けた甲は速やかに乙の指示に従った対応をする。",
  "第3条(著作権の帰属)",
  "本著作物の著作権は、対価の完済により乙に移転する。",
  "第4条(著作者人格権の帰属)",
  "本著作物の著作者人格権は、対価の完済により乙に移転する。",
  "第5条(保証)",
  "甲は、乙に対し、本著作物が第三者の著作権を侵害しないものであることを保証する。",
  "第6条(対価)",
  "乙は甲に対し、本著作物の著作権譲渡の対価、その他本契約に基づく一切の対価として、金1,500,000円(消費税別途)を、2019年11月末日までに支払う。"
].join("\n");

const conversationQ4 = [
  "甲氏:「当社が労務管理のソフトウエアを開発している会社であることはご存知かと思いますが、新たに採用管理のソフトウエアの開発を検討しております。他社にまねをされないよう、どうにかして保護することはできないでしょうか。」",
  "あなた: 「ソフトウエアであれば、著作権により保護される可能性があります。また、特許権による保護もあり得ます。」",
  "甲氏:「著作権とか特許権というのは聞いたことがあります。開発をするのは、当社のソフトウエア開発の部署の従業員なのですが、著作権や特許権は当社に帰属しますか。」",
  "あなた:「そうだとすると、いわゆる職務著作や職務発明に該当する可能性があります。その場合、著作権と特許権では、取り扱いが異なります。 [ A ] を最初から貴社に帰属させるためには、あらかじめ契約、勤務規則その他の定めにおいて、その旨を定めなければなりません。 [ B ] 。」",
  "甲氏:「なるほど。ソフトウエアの開発にあたっては、Y株式会社との共同開発も視野に入れているのですが、その場合の権利の帰属はどうなりますか。」",
  "あなた:「Y株式会社とその従業員との契約等によりますが、著作権も特許権も、貴社とY株式会社の共有になる可能性があります。」",
  "甲氏:「その場合、当社は、当該ソフトウエアを、販売したり、作って販売することを第三者に許諾したり、または、自らの権利の持分を譲渡したりするときに、Y株式会社の承諾が必要になるのでしょうか。」",
  "あなた:「Y株式会社との間で別段の定めをせず、著作権と特許権の双方で保護されることを前提とします。まず、貴社が作って販売することは承諾が [ C ] 。次に、作って販売することを第三者に許諾することは承諾が [ D ] 。従業員との契約、勤務規則などの資料を持って、弁護士に相談に行きましょう。」"
].join("\n\n");

const questions = [
  {
    id: "q1",
    year: "令和元年 第9問",
    title: "著作権 (設問1)",
    context: "以下の会話は、中小企業診断士であるあなたと、X株式会社の代表取締役 a氏との間で行われたものである。\n" +
             "a氏:「今度、人気マンガ家のYさんに、当社の企業キャラクターを創ってもらうことになりました。将来的には着ぐるみやアニメを作って活用する予定です。Yさんからその著作権の譲渡を受けるために、次の契約書を作ってみたのですがどうでしょうか。」\n\n" +
             "【契約書抜粋】\n" + contractText1 + "\n\n" +
             "あなた:「そうですね。まず第3条については( A )、検討が必要です。また、第4条については( B )。詳細は弁護士に確認した方がよいと思いますので、もしよろしければ、著作権に詳しい弁護士を紹介しますよ。」\n" +
             "a氏:「著作権の契約はなかなか難しいですね。よろしくお願いします。」",
    question: "会話の中の空欄Aに入る記述として、最も適切なものはどれか。なお、著作権法の第21条、第27条及び第28条において規定される権利は次のとおりである。\n第21条:複製権\n第27条:翻訳、翻案等する権利\n第28条:二次的著作物の利用に関する原著作者の権利",
    options: [
      "著作権は著作者の一身に専属し、譲渡することができませんから",
      "著作権法第21条から第28条の権利は、そもそも対価を支払った者に自動的に移転しますから",
      "著作権法第21条から第28条の全ての権利を特掲しないと、特掲されなかった権利は譲渡した者に留保されたと推定されますから",
      "著作権法第27条と第28条の権利は特掲しないと、これらの権利は譲渡した者に留保されたと推定されますから"
    ],
    answer: 3,
    explanation: "解答:エ\n著作権は譲渡可能ですが、翻訳・翻案権(第27条)や二次的著作物の利用に関する原著作者の権利(第28条)は、譲渡契約において特掲(特別に明記)しない限り、譲渡人に留保されたものと推定されます。将来的に着ぐるみやアニメを作成する(二次的利用)予定があるため、これらの権利の移転を明確にする特約が必要です。"
  },
  {
    id: "q2",
    year: "令和元年 第9問",
    title: "著作権 (設問2)",
    context: "(設問1と同じ会話・契約書に基づく)",
    question: "会話の中の空欄Bに入る記述として、最も適切なものはどれか。",
    options: [
      "著作者人格権は移転できますが、職務著作の場合に限られますから修正が必要です",
      "著作者人格権は移転できますが、著作者が法人である場合に限られますから修正が必要です",
      "著作者人格権は移転できませんが、特約があれば移転についてはオーバーライドすることができる任意規定ですから、このままでよいでしょう",
      "著作者人格権は移転できませんし、特約があっても移転についてはオーバーライドできない強行規定ですから、修正が必要です"
    ],
    answer: 3,
    explanation: "解答:エ\n著作者人格権(公表権、氏名表示権、同一性保持権)は、著作者の一身に専属し、他人に譲渡することができません。この規定は強行規定であり、当事者間の特約があっても移転することはできません。"
  },
  {
    id: "q3",
    year: "令和元年 第11問",
    title: "著作権② 保護期間",
    question: "著作権の保護期間に関する記述として、最も適切なものはどれか。なお、各記述の自然人の死亡年は、それぞれの著作物の公表年より遅いものとする。",
    options: [
      "2000年8月4日に公表された、映画の著作権の存続期間は、2090年12月31日までである。",
      "2000年8月4日に公表された、株式会社の従業員が職務著作として制作した同社マスコットキャラクターの著作権の存続期間は、2070年12月31日までである。",
      "2000年8月4日に公表された、写真家(自然人)に帰属する写真の著作権の存続期間は、2050年12月31日までである。",
      "2000年8月4日に公表された、マンガ家(自然人)のアシスタントが職務著作として描いた絵の著作権の存続期間は、2070年12月31日までである。"
    ],
    answer: 1,
    explanation: "解答:イ\n法人著作(職務著作)や映画の著作物の保護期間は、公表後70年です(起算点は翌年1月1日)。したがって、2000年に公表された会社名義の著作物は2001年1月1日から起算し、2070年12月31日まで存続します。個人(自然人)の実名著作物の場合は「死後70年」となります。"
  },
  {
    id: "q4",
    year: "平成30年 第18問",
    title: "職務著作・職務発明 (設問1)",
    context: conversationQ4,
    question: "会話の中の空欄AとBに入る語句の組み合わせとして、最も適切なものはどれか。",
    options: [
      "A:著作権　B:しかも、定めていない場合には、当該ソフトウエアを販売することもできません",
      "A:著作権　B:ただし、定めていない場合でも、当該ソフトウエアを販売することはできます",
      "A:特許権　B:しかも、定めていない場合には、当該ソフトウエアを販売することもできません",
      "A:特許権　B:ただし、定めていない場合でも、当該ソフトウエアを販売することはできます"
    ],
    answer: 3,
    explanation: "解答:エ\n特許権(職務発明)の場合、あらかじめ契約等で定めておかない限り、特許を受ける権利は発明者たる従業員に帰属します。一方、著作権(職務著作)は別段の定めがない限り最初から法人に帰属します。また、職務発明において従業員が特許権を取得した場合でも、使用者(会社)は無償の通常実施権(法定通常実施権)を有するため、販売等を行うことは可能です。"
  },
  {
    id: "q5",
    year: "平成30年 第18問",
    title: "職務著作・職務発明 (設問2)",
    context: conversationQ4,
    question: "会話の中の空欄CとDに入る語句の組み合わせとして、最も適切なものはどれか。",
    options: [
      "C:ない場合、できません　D:ない場合、できません",
      "C:ない場合、できません　D:なくても可能です",
      "C:なくても可能です　D:ない場合、できません",
      "C:なくても可能です　D:なくても可能です"
    ],
    answer: 0,
    explanation: "解答:ア\n共同著作物の著作者人格権及び著作財産権の行使には、全員の合意が必要です(Cは「ない場合、できない」)。また、共同発明に係る特許権についても、その持分を譲渡したり、第三者に実施権を許諾したりするには、他の共有者の同意が必要です(Dも「ない場合、できない」)。ただし、特許発明の自己実施については、別段の定めがない限り他の共有者の同意なく行えますが、本問は「著作権と特許権の双方で保護される」前提であるため、著作権側の制約から自己実施であっても同意が必要となります。"
  },
  {
    id: "q6",
    year: "令和2年 第15問",
    title: "著作物の引用",
    question: "著作権法上、著作権者の許諾を得ずに著作物を利用できる「著作物の引用」となり得る行為として、最も適切なものはどれか。",
    options: [
      "引用することができる著作物を翻訳して利用すること。",
      "公表されていない著作物を利用すること。",
      "複製の態様に応じ合理的と認められる方法及び程度により著作物の出所を明示しないで、著作物を複製すること。",
      "報道、批評、研究その他の引用の目的上正当な範囲を超えて著作物を利用すること。"
    ],
    answer: 0,
    explanation: "解答:ア\n引用の要件を満たす場合、その著作物を翻訳して利用することも著作権法第47条の6により認められています。公表されていない著作物の引用は不可(イ)、出所の明示は義務(ウ)、正当な範囲を超える引用は不可(エ)です。"
  },
  {
    id: "q7",
    year: "令和4年 第10問",
    title: "著作権法上の著作物",
    question: "著作権法に関する記述として、最も適切なものはどれか。",
    options: [
      "「講演」は「言語の著作物」には該当せず、著作物として著作権法に規定されていない。",
      "「地図」は、著作物として著作権法に規定されていない。",
      "「美術の著作物」は「美術工芸品」を含むことは、著作権法に規定されていない。",
      "「無言劇」は、著作物として著作権法に規定されている。"
    ],
    answer: 3,
    explanation: "解答:エ\n著作権法第10条において、「無言劇」は舞踊などとともに著作物として例示されています。講演(言語の著作物)、地図(図形の著作物)、美術工芸品(美術の著作物に含まれる)もすべて著作物として規定されています。"
  },
  {
    id: "q8",
    year: "令和4年 第15問",
    title: "著作権、著作者人格権",
    context: "甲氏:「弊社のパンフレットに掲載する絵柄の制作を、外部のイラストレーター乙氏に依頼することとなりました。この絵柄の著作権について教えていただきたいのですが。」\n" +
             "あなた:「乙氏は著作権法上、AとBを有します。例えば、乙氏の意に反して絵柄の内容を勝手に改変すると、Aの同一性保持権の侵害となります。AはC。」",
    question: "空欄A〜Cに入る語句の組み合わせとして、最も適切なものを下記の解答群から選べ。",
    options: [
      "A:著作権　B:著作者人格権　C:契約によって著作者から譲り受けることができます",
      "A:著作者人格権　B:著作権　C:著作者の一身に専属し、譲り受けることができません",
      "A:著作者人格権　B:著作権　C:著作者の一身に専属し、譲り受けることができませんが、同一性保持権を契約で譲渡の目的として規定すれば、著作者から譲り受けることができます",
      "A:著作者人格権　B:著作隣接権　C:契約によって著作者から譲り受けることができます"
    ],
    answer: 1,
    explanation: "解答:イ\n著作者人格権(公表権、氏名表示権、同一性保持権)は、著作者の精神的利益を保護するものであり、一身専属性があるため譲渡できません(第59条)。財産権である「著作権」とは明確に区別されます。"
  },
  {
    id: "q9",
    year: "令和4年 第11問",
    title: "不正競争防止法",
    question: "不正競争防止法に関する記述として、最も適切なものはどれか。",
    options: [
      "不正競争防止法第2条第1項第1号に規定する、いわゆる周知表示混同惹起行為において、「人の業務に係る氏名」は「商品等表示」には含まれない。",
      "不正競争防止法第2条第1項第3号に規定する、いわゆるデッドコピー規制による保護期間は、外国において最初に販売された日から起算して3年を経過するまでである。",
      "不正競争防止法第2条第1項第3号に規定する、いわゆるデッドコピー規制の要件である「模倣する」とは、他人の商品の形態に依拠して、これと実質的に同一の形態の商品を作り出すことをいう旨が、不正競争防止法に規定されている。",
      "不正競争防止法第2条第1項第11号乃至第16号で保護される限定提供データは、技術上の情報のみを指す。"
    ],
    answer: 2,
    explanation: "解答:ウ\nデッドコピー(商品形態模倣行為)の「模倣」の定義は、他人の商品の形態に依拠し、実質的に同一の形態の商品を作り出すことと明記されています。人の氏名も商品等表示に含まれ(ア誤り)、保護期間の起算点は「日本国内」で最初に販売された日です(イ誤り)。限定提供データには営業上の情報も含まれます(エ誤り)。"
  },
  {
    id: "q10",
    year: "平成30年 第11問",
    title: "不正競争防止法 (適用除外)",
    question: "不正競争防止法に関する記述として、最も適切なものはどれか。",
    options: [
      "真正品が外国で最初に販売された日から3年を経過すれば、不正競争防止法第2条第1項第3号に規定する、いわゆるデッドコピー行為の規定は適用されない。",
      "不正競争防止法第2条第1項第1号に規定する、いわゆる周知表示混同惹起行為において、商品の包装は「商品等表示」に含まれない。",
      "不正競争防止法第2条第1項第2号に規定する、いわゆる著名表示冒用行為と認められるためには、他人の商品又は営業と混同を生じさせたか否かは問われない。",
      "不正競争防止法第2条第1項第4号乃至第9号に規定される営業秘密となるには、秘密管理性、独自性、有用性の3つの要件を満たすことが必要である。"
    ],
    answer: 2,
    explanation: "解答:ウ\n著名表示冒用行為(第2条1項2号)は、著名な表示にフリーライドする行為を規制するもので、混同のおそれがなくても成立します(ウ正解)。デッドコピーの起算点は日本国内での最初の販売日(ア誤り)。商品等表示には商品の包装も含まれます(イ誤り)。営業秘密の要件は「秘密管理性、有用性、非公知性」です(エ誤り)。"
  },
  {
    id: "q11",
    year: "令和元年 第10問",
    title: "意匠法、商標法、不正競争防止法",
    question: "物の形状を保護する意匠法、商標法、不正競争防止法に関する記述として、最も適切なものはどれか。",
    options: [
      "自動二輪車の形状が意匠登録された場合、その意匠権は同じ形状のチョコレートにも及ぶ。",
      "自動二輪車の形状が不正競争防止法第2条第1項第1号の商品等表示混同惹起行為として保護されるには、それが当該メーカーの商品等表示として需要者の間に広く認識されている必要がある。",
      "自動二輪車の形状について意匠登録出願をした場合、所定期間内であれば立体商標の商標登録出願に出願変更することができる。",
      "自動二輪車の形状は商品そのものの形状なので、立体商標として登録されることはない。"
    ],
    answer: 1,
    explanation: "解答:イ\n不正競争防止法の周知表示混同惹起行為による保護を受けるには、その形態が商品等表示として「需要者の間に広く認識されている(周知性)」ことが必要です。意匠権は非類似の物品(二輪車とチョコ)には及びません(ア誤り)。意匠登録出願から商標登録出願への変更制度はありません(ウ誤り)。識別力があれば商品の形状そのものも立体商標として登録可能です(エ誤り)。"
  },
  {
    id: "q12",
    year: "平成24年 第10問",
    title: "不正競争防止法 (商品等表示)",
    question: "不正競争防止法の不正競争に該当する商品等表示に関する記述として最も適切なものはどれか。",
    options: [
      "外国でのみ著名な商品等表示の使用を第三者に許諾している甲は、その商品等表示と類似の商品等表示である標章を付した商品を譲渡して、当該第三者の商品と混同を生じさせる行為を行った乙に対して、その標章を付した商品の引き渡し及び損害賠償を請求することができる。",
      "関西地方の需要者の間に広く認識されている商品等表示の使用を第三者に許諾している甲は、その商品等表示と同一の商品等表示である標章を付した商品を譲渡して、当該第三者の商品と混同を生じるおそれがある行為を行った乙に対して、その標章を付した商品の廃棄及び標章を製造する装置の除却を請求することができる。",
      "関東地方の需要者の間に広く認識されている商品等表示を使用している甲は、その商品等表示と非類似の商品等表示である看板を使用した商品を譲渡した乙に対して、その看板の廃棄と謝罪広告を請求することができる。",
      "世界中の需要者に広く認識されている商品等表示を使用している甲は、その商品等表示と非類似の商品等表示である看板を使用して営業を行った乙に対して、不当利得の返還及びその看板の廃棄を請求することができる。"
    ],
    answer: 1,
    explanation: "解答:イ\n周知表示混同惹起行為の要件となる「周知性」は、全国的である必要はなく、一地方(関西地方など)で広く認識されていれば足ります。また、ライセンサーも不正競争防止法による保護対象となり、差止や廃棄請求が可能です。非類似の表示を用いた場合は混同惹起行為にあたりません(ウ、エ誤り)。"
  },
  {
    id: "q13",
    year: "平成29年 第13問",
    title: "不正競争防止法 (適用除外)",
    question: "不正競争に関する記述として、最も適切なものはどれか。",
    options: [
      "他人の商品等表示として需要者の間に広く認識されているものであっても、自己の氏名を使用する行為は不正競争になることはない。",
      "他人の商品等表示として需要者の間に広く認識されているものであっても、需要者の間に広く認識される前からその商品等表示と同一の商品等表示を使用する者がその商品等表示を使用する行為は不正競争になることはない。",
      "日本国内において最初に販売された日から起算して三年を経過した商品について、その商品の形態を模倣した商品を譲渡する行為は不正競争になることはない。",
      "不正の手段により取得した技術上の秘密を使用する行為に対する差止請求権が時効によって消滅した後に当該使用行為に基づいて生じた物の譲渡行為は不正競争になることはない。"
    ],
    answer: 3,
    explanation: "解答:エ\n平成27年改正により、営業秘密侵害行為に基づく差止請求権が消滅時効(3年または20年)にかかった後において、その営業秘密を使用して生じた物(侵害品)を譲渡等する行為は、適用除外として不正競争に該当しないとされました。自己の氏名の使用や先使用であっても、「不正の目的」がある場合は適用除外にならず不正競争となります(ア、イ誤り)。形態模倣の期限(3年)を過ぎていても、その形態が周知性を獲得していれば周知表示混同惹起行為になる可能性があります(ウ誤り)。"
  }
];

// --- Main Application Component ---
export default function App() {
  const [passphrase, setPassphrase] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentMode, setCurrentMode] = useState("home"); 
  const [quizMode, setQuizMode] = useState("all"); 
  
  const [userData, setUserData] = useState({
    answers: {},
    reviewFlags: {},
    progressIndex: 0,
    progressMode: null
  });
  
  const [filteredQuestions, setFilteredQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!passphrase.trim()) return;
    setIsLoading(true);

    try {
      await signInAnonymously(auth);
      const docRef = doc(db, APP_ID, passphrase.trim());
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        setUserData({
          answers: data.answers || {},
          reviewFlags: data.reviewFlags || {},
          progressIndex: data.progressIndex || 0,
          progressMode: data.progressMode || null
        });
      } else {
        const initialData = { answers: {}, reviewFlags: {}, progressIndex: 0, progressMode: null };
        await setDoc(docRef, initialData);
        setUserData(initialData);
      }
      setIsLoggedIn(true);
      setCurrentMode("menu");
    } catch (error) {
      console.error("Login failed:", error);
      alert("ログインに失敗しました。接続環境を確認してください。");
    } finally {
      setIsLoading(false);
    }
  };

  const saveDataToCloud = async (updates) => {
    if (!isLoggedIn || !passphrase) return;
    try {
      const docRef = doc(db, APP_ID, passphrase.trim());
      await setDoc(docRef, updates, { merge: true });
    } catch (error) {
      console.error("Failed to save data:", error);
    }
  };

  const prepareQuestionsList = useCallback((mode) => {
    let list = [];
    if (mode === "all") {
      list = [...questions];
    } else if (mode === "wrong") {
      list = questions.filter(q => userData.answers?.[q.id] === false);
    } else if (mode === "review") {
      list = questions.filter(q => userData.reviewFlags?.[q.id] === true);
    }
    return list;
  }, [userData]);

  const startQuiz = async (mode, isResume = false) => {
    const targetMode = isResume ? (userData.progressMode || "all") : mode;
    const list = prepareQuestionsList(targetMode);

    if (list.length === 0) {
      alert("対象となる問題がありません。");
      return;
    }

    setQuizMode(targetMode);
    setFilteredQuestions(list);
    
    let startIndex = 0;
    if (isResume && userData.progressIndex > 0 && userData.progressIndex < list.length) {
      startIndex = userData.progressIndex;
    }

    setCurrentQuestionIndex(startIndex);
    setShowExplanation(false);
    setSelectedOption(null);
    setCurrentMode("quiz");

    if (!isResume) {
      const updates = { progressIndex: 0, progressMode: targetMode };
      setUserData(prev => ({ ...prev, ...updates }));
      await saveDataToCloud(updates);
    }
  };

  const resetAndStart = async () => {
    const updates = { progressIndex: 0, progressMode: null };
    setUserData(prev => ({ ...prev, ...updates }));
    await saveDataToCloud(updates);
  };

  const handleAnswer = async (optIndex) => {
    if (showExplanation) return; 

    const currentQ = filteredQuestions[currentQuestionIndex];
    if (!currentQ) return;

    const isCorrect = optIndex === currentQ.answer;
    const newAnswers = { ...userData.answers, [currentQ.id]: isCorrect };
    
    setSelectedOption(optIndex);
    setShowExplanation(true);
    
    const updates = {
      answers: newAnswers,
      progressIndex: currentQuestionIndex,
      progressMode: quizMode
    };
    
    setUserData(prev => ({ ...prev, ...updates }));
    await saveDataToCloud(updates);
  };

  const toggleReview = async (qId) => {
    const newVal = !userData.reviewFlags?.[qId];
    const newFlags = { ...userData.reviewFlags, [qId]: newVal };
    setUserData(prev => ({ ...prev, reviewFlags: newFlags }));
    await saveDataToCloud({ reviewFlags: newFlags });
  };

  const nextQuestion = async () => {
    const nextIdx = currentQuestionIndex + 1;
    if (nextIdx >= filteredQuestions.length) {
      const updates = { progressIndex: 0, progressMode: null };
      setUserData(prev => ({ ...prev, ...updates }));
      await saveDataToCloud(updates);
      setCurrentMode("history");
    } else {
      setCurrentQuestionIndex(nextIdx);
      setShowExplanation(false);
      setSelectedOption(null);
      
      const updates = { progressIndex: nextIdx, progressMode: quizMode };
      setUserData(prev => ({ ...prev, ...updates }));
      await saveDataToCloud(updates);
    }
  };

  const goHome = async () => {
    setCurrentMode("menu");
  };

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-50 text-slate-500">
        <div className="animate-pulse flex flex-col items-center">
          <RotateCcw className="w-8 h-8 animate-spin mb-4" />
          <p>データを読み込み中...</p>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
        <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
          <div className="flex flex-col items-center mb-8">
            <Bookmark className="w-12 h-12 text-blue-600 mb-2" />
            <h1 className="text-2xl font-bold text-slate-800">過去問セレクト演習</h1>
            <p className="text-slate-500 text-sm mt-2">著作権と不正競争防止法</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">合言葉 (ユーザーID)</label>
              <input
                type="text"
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                placeholder="例: secret-key-123"
                required
              />
              <p className="text-xs text-slate-500 mt-2">
                同じ合言葉を入力すると、他の端末でも履歴を引き継げます。
              </p>
            </div>
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg flex items-center justify-center transition-colors"
            >
              学習を始める
              <ChevronRight className="w-5 h-5 ml-1" />
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (currentMode === "menu") {
    const hasProgress = userData.progressIndex > 0 && userData.progressMode;

    return (
      <div className="min-h-screen bg-slate-100 p-4 sm:p-8">
        <div className="max-w-xl mx-auto space-y-6">
          <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-100 p-2 rounded-full">
                <AlertCircle className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h2 className="font-bold text-slate-800">学習メニュー</h2>
                <p className="text-xs text-slate-500">ID: {passphrase}</p>
              </div>
            </div>
          </div>

          {hasProgress && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-5 shadow-sm">
              <h3 className="text-yellow-800 font-bold flex items-center mb-2">
                <Clock className="w-5 h-5 mr-2" />
                学習の続きがあります
              </h3>
              <p className="text-sm text-yellow-700 mb-4">
                前回は「{userData.progressMode === 'all' ? 'すべての問題' : userData.progressMode === 'wrong' ? '前回不正解のみ' : '要復習のみ'}」の【問題{userData.progressIndex + 1}】まで進んでいます。
              </p>
              <div className="flex space-x-3">
                <button
                  onClick={() => startQuiz(userData.progressMode, true)}
                  className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white font-medium py-2 rounded-lg text-sm transition-colors"
                >
                  続きから再開する
                </button>
                <button
                  onClick={resetAndStart}
                  className="flex-1 bg-white hover:bg-slate-50 text-slate-600 border border-slate-300 font-medium py-2 rounded-lg text-sm transition-colors"
                >
                  最初から始める
                </button>
              </div>
            </div>
          )}

          <div className="grid gap-4">
            <button
              onClick={() => startQuiz("all")}
              className="bg-white hover:bg-blue-50 border border-slate-200 p-5 rounded-lg shadow-sm flex items-center justify-between group transition-colors"
            >
              <div className="text-left">
                <h3 className="font-bold text-slate-800 group-hover:text-blue-700">すべての問題</h3>
                <p className="text-sm text-slate-500 mt-1">全13問を通しで学習します</p>
              </div>
              <ChevronRight className="text-slate-400 group-hover:text-blue-500" />
            </button>

            <button
              onClick={() => startQuiz("wrong")}
              className="bg-white hover:bg-red-50 border border-slate-200 p-5 rounded-lg shadow-sm flex items-center justify-between group transition-colors"
            >
              <div className="text-left">
                <h3 className="font-bold text-slate-800 group-hover:text-red-700">前回不正解の問題のみ</h3>
                <p className="text-sm text-slate-500 mt-1">弱点を集中的に克服します</p>
              </div>
              <ChevronRight className="text-slate-400 group-hover:text-red-500" />
            </button>

            <button
              onClick={() => startQuiz("review")}
              className="bg-white hover:bg-green-50 border border-slate-200 p-5 rounded-lg shadow-sm flex items-center justify-between group transition-colors"
            >
              <div className="text-left">
                <h3 className="font-bold text-slate-800 group-hover:text-green-700">要復習の問題のみ</h3>
                <p className="text-sm text-slate-500 mt-1">チェックを付けた問題を復習します</p>
              </div>
              <ChevronRight className="text-slate-400 group-hover:text-green-500" />
            </button>

            <button
              onClick={() => setCurrentMode("history")}
              className="mt-4 bg-slate-800 hover:bg-slate-700 text-white p-4 rounded-lg shadow-sm flex items-center justify-center transition-colors font-medium"
            >
              <List className="w-5 h-5 mr-2" />
              学習履歴・結果一覧
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentMode === "quiz" && filteredQuestions.length > 0) {
    const currentQ = filteredQuestions[currentQuestionIndex];
    const isReviewed = userData.reviewFlags?.[currentQ.id] || false;

    return (
      <div className="min-h-screen bg-slate-50 p-4 sm:p-6 font-sans text-slate-800">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <button onClick={goHome} className="text-slate-500 hover:text-slate-800 flex items-center transition-colors">
              <Home className="w-5 h-5 mr-1" />
              <span className="text-sm font-medium">ホーム</span>
            </button>
            <div className="text-sm font-bold bg-white px-3 py-1 rounded-full shadow-sm border border-slate-200 text-slate-600">
              {currentQuestionIndex + 1} / {filteredQuestions.length}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-6">
            <div className="bg-blue-600 text-white px-5 py-4 flex justify-between items-center">
              <h2 className="font-bold text-lg">{currentQ.title}</h2>
              <span className="text-xs bg-blue-500 px-2 py-1 rounded border border-blue-400">
                {currentQ.year}
              </span>
            </div>

            <div className="p-5 sm:p-7">
              {currentQ.context && (
                <div className="bg-slate-50 p-4 rounded-lg mb-6 border border-slate-200 text-sm leading-relaxed whitespace-pre-wrap">
                  {currentQ.context}
                </div>
              )}
              
              <div className="font-medium text-lg leading-relaxed mb-6 whitespace-pre-wrap">
                {currentQ.question}
              </div>

              <div className="space-y-3">
                {currentQ.options.map((opt, idx) => {
                  let btnClass = "w-full text-left p-4 rounded-lg border-2 transition-all ";
                  if (!showExplanation) {
                    btnClass += "border-slate-200 hover:border-blue-400 hover:bg-blue-50";
                  } else {
                    if (idx === currentQ.answer) {
                      btnClass += "border-green-500 bg-green-50 text-green-900";
                    } else if (idx === selectedOption) {
                      btnClass += "border-red-400 bg-red-50 text-red-900";
                    } else {
                      btnClass += "border-slate-200 opacity-50";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleAnswer(idx)}
                      disabled={showExplanation}
                      className={btnClass}
                    >
                      <div className="flex">
                        <span className="font-bold mr-3">{idx + 1}.</span>
                        <span className="leading-relaxed text-sm sm:text-base">{opt}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {showExplanation && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-bottom-4">
              <div className={`px-5 py-4 flex items-center ${selectedOption === currentQ.answer ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                {selectedOption === currentQ.answer ? (
                  <Check className="w-6 h-6 mr-2 font-bold" />
                ) : (
                  <X className="w-6 h-6 mr-2 font-bold" />
                )}
                <span className="font-bold text-lg">
                  {selectedOption === currentQ.answer ? "正解！" : "不正解..."}
                </span>
              </div>
              
              <div className="p-5 sm:p-7">
                <h3 className="font-bold text-slate-800 mb-3 border-b pb-2">解説</h3>
                <div className="text-slate-700 leading-relaxed text-sm sm:text-base whitespace-pre-wrap mb-6">
                  {currentQ.explanation}
                </div>

                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-8 pt-4 border-t border-slate-100">
                  <label className="flex items-center cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={isReviewed}
                      onChange={() => toggleReview(currentQ.id)}
                      className="w-5 h-5 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                    />
                    <span className="ml-2 font-medium text-slate-600 group-hover:text-slate-800">
                      要復習リストに入れる
                    </span>
                  </label>

                  <button
                    onClick={nextQuestion}
                    className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg flex items-center justify-center transition-colors"
                  >
                    {currentQuestionIndex + 1 >= filteredQuestions.length ? "結果を見る" : "次の問題へ"}
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </button>
                </div>
              </div>
            </div>
          )}
          <div className="h-24"></div> 
        </div>
      </div>
    );
  }

  if (currentMode === "history") {
    return (
      <div className="min-h-screen bg-slate-50 p-4 sm:p-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-slate-800">学習履歴・結果一覧</h2>
            <button
              onClick={goHome}
              className="bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 font-medium py-2 px-4 rounded-lg flex items-center transition-colors"
            >
              <Home className="w-4 h-4 mr-2" />
              メニューへ戻る
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-600 text-sm">
                    <th className="p-4 border-b font-medium w-16">No.</th>
                    <th className="p-4 border-b font-medium">問題名・出題年度</th>
                    <th className="p-4 border-b font-medium text-center w-24">判定</th>
                    <th className="p-4 border-b font-medium text-center w-28">要復習</th>
                  </tr>
                </thead>
                <tbody>
                  {questions.map((q, idx) => {
                    const ans = userData.answers?.[q.id];
                    const isReviewed = userData.reviewFlags?.[q.id] || false;
                    
                    return (
                      <tr key={q.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-4 border-b text-slate-500">{idx + 1}</td>
                        <td className="p-4 border-b">
                          <div className="font-medium text-slate-800">{q.title}</div>
                          <div className="text-xs text-slate-500 mt-1">{q.year}</div>
                        </td>
                        <td className="p-4 border-b text-center">
                          {ans === true ? (
                            <span className="inline-flex items-center justify-center bg-green-100 text-green-700 w-8 h-8 rounded-full font-bold">
                              〇
                            </span>
                          ) : ans === false ? (
                            <span className="inline-flex items-center justify-center bg-red-100 text-red-700 w-8 h-8 rounded-full font-bold">
                              ×
                            </span>
                          ) : (
                            <span className="text-slate-300">-</span>
                          )}
                        </td>
                        <td className="p-4 border-b text-center">
                          <button 
                            onClick={() => toggleReview(q.id)}
                            className="p-2 hover:bg-slate-100 rounded-full transition-colors inline-block"
                          >
                            <Bookmark className={`w-5 h-5 ${isReviewed ? 'fill-blue-500 text-blue-500' : 'text-slate-300'}`} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}