"use strict";

const express = require("express");
const app = express();

app.set("view engine", "ejs");
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: true }));

// マンチェスター・ユナイテッドの選手データ
let players = [
    { id: 1, name: "センネ・ラメンス", shirt_number: 1, position: "GK", nationality: "ベルギー" },
    { id: 2, name: "ディオゴ・ダロト", shirt_number: 2, position: "DF", nationality: "ポルトガル" },
    { id: 3, name: "ヌセア・マズラウィ", shirt_number: 3, position: "DF", nationality: "モロッコ" },
    { id: 4, name: "ハリー・マグワイア", shirt_number: 5, position: "DF", nationality: "イングランド" },
    { id: 5, name: "ルーク・ショー", shirt_number: 23, position: "DF", nationality: "イングランド" },
    { id: 6, name: "メイソン・マウント", shirt_number: 7, position: "MF", nationality: "イングランド" },
    { id: 7, name: "ブルーノ・フェルナンデス", shirt_number: 8, position: "MF", nationality: "ポルトガル" },
    { id: 8, name: "アンドレイ・サントス", shirt_number: 17, position: "MF", nationality: "ブラジル" },
    { id: 9, name: "コビー・メイヌー", shirt_number: 37, position: "MF", nationality: "イングランド" },
    { id: 10, name: "マーカス・ラッシュフォード", shirt_number: 9, position: "FW", nationality: "イングランド" },
    { id: 11, name: "ブライアン・ムベウモ", shirt_number: 19, position: "FW", nationality: "カメルーン" }
];
// 次に登録する選手のID
let nextPlayerId = Math.max(0, ...players.map(player => player.id)) + 1;

// 登録・編集で入力できる4項目だけを取り出す
function readPlayerForm(body = {}) {
    const data = {};
    for (const key of ["name", "shirt_number", "position", "nationality"]) {
        data[key] = typeof body[key] === "string" ? body[key].trim() : "";
    }

    // 数字だけで入力された背番号を数値に変換する
    if (/^\d+$/.test(data.shirt_number)) {
        data.shirt_number = Number(data.shirt_number);
    }
    return data;
}

function getPlayerFormError(data) {
    if (!data.name) return "選手名を入力してください．";
    if (!Number.isSafeInteger(data.shirt_number) || data.shirt_number < 1) {
        return "背番号は1以上の整数を半角数字で入力してください．";
    }
    if (!data.position) return "ポジションを入力してください．";
    if (!data.nationality) return "国籍を入力してください．";
    return "";
}

// 選手の一覧表示
app.get("/players", (req, res) => {
    res.render("players", { data: players });
});

// 選手の新規登録画面（/players/:number より先に定義する）
app.get("/players/create", (req, res) => {
    res.render("players_create", { data: {}, error: "" });
});

// 選手の新規登録処理
app.post("/players", (req, res) => {
    const data = readPlayerForm(req.body);
    const error = getPlayerFormError(data);
    if (error) {
        return res.status(400).render("players_create", { data, error });
    }

    players.push({ id: nextPlayerId, ...data });
    nextPlayerId++;
    res.redirect("/players");
});

// URLのnumberは0から始まる配列の添字
function getPlayer(number) {
    if (!/^\d+$/.test(number)) {
        return undefined;
    }
    return players[Number(number)];
}

// 選手の詳細表示
app.get("/players/:number", (req, res) => {
    const player = getPlayer(req.params.number);
    if (!player) {
        return res.status(404).send("選手が見つかりません");
    }

    res.render("players_detail", { data: player, number: Number(req.params.number) });
});

// 選手情報の編集画面
app.get("/players/edit/:number", (req, res) => {
    const player = getPlayer(req.params.number);
    if (!player) {
        return res.status(404).send("選手が見つかりません");
    }

    res.render("players_edit", { data: player, number: Number(req.params.number), error: "" });
});

// 選手情報の更新処理
app.post("/players/update/:number", (req, res) => {
    const player = getPlayer(req.params.number);
    if (!player) {
        return res.status(404).send("選手が見つかりません");
    }

    // 編集中に配列の添字がずれても，別の選手を更新しない
    if (!req.body || req.body.id !== String(player.id)) {
        return res.status(409).send("一覧に戻って選手を選び直してください");
    }

    const data = readPlayerForm(req.body);
    const error = getPlayerFormError(data);
    if (error) {
        return res.status(400).render("players_edit", {
            data: { id: player.id, ...data },
            number: Number(req.params.number),
            error
        });
    }

    Object.assign(player, data);
    res.redirect("/players");
});

// 選手の削除処理
app.post("/players/delete/:number", (req, res) => {
    const player = getPlayer(req.params.number);
    if (!player) {
        return res.status(404).send("選手が見つかりません");
    }

    if (!req.body || req.body.id !== String(player.id)) {
        return res.status(409).send("一覧に戻って選手を選び直してください");
    }

    players.splice(Number(req.params.number), 1);
    res.redirect("/players");
});

// サッカーのドリブル技術（初級・中級・上級を各5種類）
let skills = [
    {
        id: 1, name: "ボディフェイント", difficulty: "初級",
        description: "右肩を下げて右に踏み込み，相手が動いたら左足の外側で左へ持ち出す．",
        situation: "サイドで相手と向かい合い，縦にも中央にも進めるとき．"
    },
    {
        id: 2, name: "シザース", difficulty: "初級",
        description: "右足でボールの前を内側から外側へまたぎ，左足の外側で左斜め前へ運ぶ．",
        situation: "正面の相手を片側に誘って，反対側を抜きたいとき．"
    },
    {
        id: 3, name: "キックフェイント", difficulty: "初級",
        description: "ボールの横に軸足を踏み込み，蹴る直前に足の振りを止めて横へずらす．",
        situation: "クロスやシュートを防ごうと相手が足を伸ばしてくるとき．"
    },
    {
        id: 4, name: "切り返し", difficulty: "初級",
        description: "前へ運んでいたボールを足の内側で引き戻し，体の向きを変えて逆方向へ進む．",
        situation: "タッチライン際で縦への進路をふさがれたとき．"
    },
    {
        id: 5, name: "緩急", difficulty: "初級",
        description: "歩幅を小さくして一度減速し，相手が速度を落とした瞬間に前へ大きく蹴り出して加速する．",
        situation: "サイドで相手と並走し，前方に走り込めるスペースがあるとき．"
    },
    {
        id: 6, name: "ダブルタッチ", difficulty: "中級",
        description: "右足の内側で左へずらし，すぐに左足の内側で前へ押し出す．",
        situation: "相手が出してきた足を横にかわして前進したいとき．"
    },
    {
        id: 7, name: "クライフターン", difficulty: "中級",
        description: "右足で蹴るふりをして，足の内側でボールを左の軸足の後ろへ通し，体を反転させる．",
        situation: "ゴールライン際でクロスのコースを切られ，後ろへ向き直りたいとき．"
    },
    {
        id: 8, name: "ダブルシザース", difficulty: "中級",
        description: "右足，左足の順にボールの前を内側から外側へまたぎ，右足の外側で持ち出す．",
        situation: "一度のまたぎでは相手が動かず，もう一度左右に揺さぶりたいとき．"
    },
    {
        id: 9, name: "ステップオーバー", difficulty: "中級",
        description: "右足でボールを外側から内側へまたぎ，左へ進むふりをして右足の外側で右へ運ぶ．",
        situation: "中央へ切り込む動きを見せて，相手の外側を突破したいとき．"
    },
    {
        id: 10, name: "軸足当て", difficulty: "中級",
        description: "右足の内側で左の軸足にボールを当て，軸足の角度を調整して跳ね返ったボールを前へ運ぶ．",
        situation: "相手との距離が近く，大きくボールを動かす余裕がないとき．"
    },
    {
        id: 11, name: "エラシコ", difficulty: "上級",
        description: "右足の外側で右へ押し出したボールを，同じ足の内側ですぐに左へ切り返す．",
        situation: "右へ抜ける動きに合わせて相手が重心を移したとき．"
    },
    {
        id: 12, name: "逆エラシコ", difficulty: "上級",
        description: "右足の内側で左へ動かしたボールを，同じ足の外側で素早く右へ押し出す．",
        situation: "相手が内側への切り込みを警戒していて，外側にスペースがあるとき．"
    },
    {
        id: 13, name: "マルセイユルーレット", difficulty: "上級",
        description: "片足の裏でボールを引き，相手に背を向けながら反対の足裏に持ち替え，回転して抜け出す．",
        situation: "正面から寄せられ，体を相手とボールの間に入れて守りたいとき．"
    },
    {
        id: 14, name: "ドラゴンステップオーバー", difficulty: "上級",
        description: "左足の裏で右へ転がす動きに合わせて右足でボールをまたぎ，左足の外側で左へ持ち出す．",
        situation: "サイドの1対1で，横へ移動するボールに反応した相手の逆を取りたいとき．"
    },
    {
        id: 15, name: "波田野フェイント", difficulty: "上級",
        description: "細かいタッチでボールを足元に置き，体を横に振って相手を誘い，相手が踏み込んだ瞬間に逆へ運ぶ．",
        situation: "タッチライン際などの狭い場所で，相手との間に一歩分のスペースを作りたいとき．"
    }
];

// 技のIDは配列の添字とは別に管理する
let nextSkillId = Math.max(0, ...skills.map(skill => skill.id)) + 1;
const skillLevels = ["初級", "中級", "上級"];

// 技の新規登録画面（/skills/:number より先に定義する）
app.get("/skills/create", (req, res) => {
    res.render("skills_create", { data: {}, levels: skillLevels, error: "" });
});

// 入力された4項目を文字列として受け取り，前後の空白を除く
function readSkillForm(body = {}) {
    const data = {};
    for (const key of ["name", "difficulty", "description", "situation"]) {
        data[key] = typeof body[key] === "string" ? body[key].trim() : "";
    }
    return data;
}

function isValidSkill(data) {
    return data.name !== "" && skillLevels.includes(data.difficulty)
        && data.description !== "" && data.situation !== "";
}

// 技の新規登録処理
app.post("/skills", (req, res) => {
    const data = readSkillForm(req.body);
    if (!isValidSkill(data)) {
        return res.status(400).render("skills_create", {
            data: data,
            levels: skillLevels,
            error: "技の名称，やり方，使用する場面を入力し，難易度を選んでください．"
        });
    }

    skills.push({ id: nextSkillId, ...data });
    nextSkillId++;
    res.redirect("/skills");
});

// 技の一覧表示
app.get("/skills", (req, res) => {
    res.render("skills", { data: skills });
});

// 詳細表示・編集・更新・削除で，URLの添字から技を取得する
function getSkill(number) {
    if (!/^\d+$/.test(number)) {
        return undefined;
    }
    return skills[Number(number)];
}

// 技の詳細表示（numberは0から始まる配列の添字）
app.get("/skills/:number", (req, res) => {
    const skill = getSkill(req.params.number);
    if (!skill) {
        return res.status(404).send("技が見つかりません");
    }

    res.render("skills_detail", { data: skill, number: Number(req.params.number) });
});

// 技の編集画面
app.get("/skills/edit/:number", (req, res) => {
    const skill = getSkill(req.params.number);
    if (!skill) {
        return res.status(404).send("技が見つかりません");
    }

    res.render("skills_edit", {
        data: skill,
        number: Number(req.params.number),
        levels: skillLevels,
        error: ""
    });
});

// 技の削除処理
app.post("/skills/delete/:number", (req, res) => {
    const skill = getSkill(req.params.number);
    if (!skill) {
        return res.status(404).send("技が見つかりません");
    }

    // 詳細画面を開いた後に添字がずれていたら，別の技を削除せずに止める
    if (!req.body || req.body.id !== String(skill.id)) {
        return res.status(409).send("一覧に戻って技を選び直してください");
    }

    skills.splice(Number(req.params.number), 1);
    res.redirect("/skills");
});

// 技の更新処理
app.post("/skills/update/:number", (req, res) => {
    const skill = getSkill(req.params.number);
    if (!skill) {
        return res.status(404).send("技が見つかりません");
    }

    // 編集中に配列の順番が変わっても，別の技を更新しない
    if (!req.body || req.body.id !== String(skill.id)) {
        return res.status(409).send("一覧に戻って技を選び直してください");
    }

    const data = readSkillForm(req.body);
    if (!isValidSkill(data)) {
        return res.status(400).render("skills_edit", {
            data: { id: skill.id, ...data },
            number: Number(req.params.number),
            levels: skillLevels,
            error: "技の名称，やり方，使用する場面を入力し，難易度を選んでください．"
        });
    }

    skill.name = data.name;
    skill.difficulty = data.difficulty;
    skill.description = data.description;
    skill.situation = data.situation;
    res.redirect("/skills");
});

// 高円宮杯 JFA U-18サッカープレミアリーグ（2026年度の地区別最終順位順）
const teamAreas = ["EAST", "WEST"];
const teams = [
    // EAST
    {
        id: 1, name: "流通経済大学付属柏高校", type: "高校",
        prefecture: "千葉県", area: "EAST",
        description: "2026年度EAST第1位（16勝2分4敗，勝点50）．13年ぶりにEASTを制し，ファイナルでは神戸に0-1で敗れた．"
    },
    {
        id: 2, name: "鹿島アントラーズユース", type: "ユース",
        prefecture: "茨城県", area: "EAST",
        description: "2026年度EAST第2位（16勝1分5敗，勝点49）．地区最多の64得点を挙げ，首位まで勝点1差だった．"
    },
    {
        id: 3, name: "柏レイソルU-18", type: "ユース",
        prefecture: "千葉県", area: "EAST",
        description: "2026年度EAST第3位（14勝4分4敗，勝点46）．22試合で失点は地区最少の13．"
    },
    {
        id: 4, name: "FC東京U-18", type: "ユース",
        prefecture: "東京都", area: "EAST",
        description: "2026年度EAST第4位（12勝3分7敗，勝点39）．最終節は優勝した流経大柏と1-1で引き分けた．"
    },
    {
        id: 5, name: "前橋育英高校", type: "高校",
        prefecture: "群馬県", area: "EAST",
        description: "2026年度EAST第5位（10勝4分8敗，勝点34）．流経大柏との対戦成績は2-1，0-2の1勝1敗だった．"
    },
    {
        id: 6, name: "青森山田高校", type: "高校",
        prefecture: "青森県", area: "EAST",
        description: "2026年度EAST第6位（10勝2分10敗，勝点32）．流経大柏との対戦では，3-1と3-0で2勝を挙げた．"
    },
    {
        id: 7, name: "帝京長岡高校", type: "高校",
        prefecture: "新潟県", area: "EAST",
        description: "2026年度EAST第7位（8勝3分11敗，勝点27）．FC東京と並び，地区で3番目に多い45得点を挙げた．"
    },
    {
        id: 8, name: "東京ヴェルディユース", type: "ユース",
        prefecture: "東京都", area: "EAST",
        description: "2026年度EAST第8位（7勝4分11敗，勝点25）．昌平と勝点で並び，得失点差で2点上回った．"
    },
    {
        id: 9, name: "昌平高校", type: "高校",
        prefecture: "埼玉県", area: "EAST",
        description: "2026年度EAST第9位（7勝4分11敗，勝点25）．37得点を挙げ，10位の川崎とは勝点7差だった．"
    },
    {
        id: 10, name: "川崎フロンターレU-18", type: "ユース",
        prefecture: "神奈川県", area: "EAST",
        description: "2026年度EAST第10位（5勝3分14敗，勝点18）．横浜FCに勝点2差をつけ，プレミアリーグに残留した．"
    },
    {
        id: 11, name: "横浜FCユース", type: "ユース",
        prefecture: "神奈川県", area: "EAST",
        description: "2026年度EAST第11位（4勝4分14敗，勝点16）．流経大柏との対戦では，3-3の引き分けで勝点1を獲得した．"
    },
    {
        id: 12, name: "ベガルタ仙台ユース", type: "ユース",
        prefecture: "宮城県", area: "EAST",
        description: "2026年度EAST第12位（3勝6分13敗，勝点15）．引き分けは地区最多の6試合だった．"
    },
    // WEST
    {
        id: 13, name: "ヴィッセル神戸U-18", type: "ユース",
        prefecture: "兵庫県", area: "WEST",
        description: "2026年度WEST第1位（14勝4分4敗，勝点46）．WESTを連覇し，ファイナルで流経大柏に1-0で勝利して初の日本一に輝いた．"
    },
    {
        id: 14, name: "サガン鳥栖U-18", type: "ユース",
        prefecture: "佐賀県", area: "WEST",
        description: "2026年度WEST第2位（14勝3分5敗，勝点45）．失点は地区最少の24．首位の神戸と同じ14勝を挙げた．"
    },
    {
        id: 15, name: "アビスパ福岡U-18", type: "ユース",
        prefecture: "福岡県", area: "WEST",
        description: "2026年度WEST第3位（12勝3分7敗，勝点39）．25失点は鳥栖に次ぐ地区2位の少なさだった．"
    },
    {
        id: 16, name: "サンフレッチェ広島F.Cユース", type: "ユース",
        prefecture: "広島県", area: "WEST",
        description: "2026年度WEST第4位（11勝5分6敗，勝点38）．名古屋と勝点で並び，得失点差で4点上回った．"
    },
    {
        id: 17, name: "名古屋グランパスU-18", type: "ユース",
        prefecture: "愛知県", area: "WEST",
        description: "2026年度WEST第5位（11勝5分6敗，勝点38）．磐田と並ぶ49得点を挙げ，神戸からも3-1で勝利を収めた．"
    },
    {
        id: 18, name: "大津高校", type: "高校",
        prefecture: "熊本県", area: "WEST",
        description: "2026年度WEST第6位（10勝2分10敗，勝点32）．高校の中ではWEST最上位で，32得点，31失点を記録した．"
    },
    {
        id: 19, name: "米子北高校", type: "高校",
        prefecture: "鳥取県", area: "WEST",
        description: "2026年度WEST第7位（9勝4分9敗，勝点31）．得失点差はプラス12．優勝した神戸に4-0で勝利した試合もあった．"
    },
    {
        id: 20, name: "ガンバ大阪ユース", type: "ユース",
        prefecture: "大阪府", area: "WEST",
        description: "2026年度WEST第8位（8勝6分8敗，勝点30）．神戸との2試合は，1-4の敗戦と3-0の勝利で1勝1敗だった．"
    },
    {
        id: 21, name: "神村学園高等部", type: "高校",
        prefecture: "鹿児島県", area: "WEST",
        description: "2026年度WEST第9位（7勝6分9敗，勝点27）．神戸と対戦した2試合では，3-3の引き分けと3-5の敗戦で計6得点を挙げた．"
    },
    {
        id: 22, name: "東山高校", type: "高校",
        prefecture: "京都府", area: "WEST",
        description: "2026年度WEST第10位（6勝4分12敗，勝点22）．11位の磐田に勝点3差をつけ，プレミアリーグに残留した．"
    },
    {
        id: 23, name: "ジュビロ磐田U-18", type: "ユース",
        prefecture: "静岡県", area: "WEST",
        description: "2026年度WEST第11位（5勝4分13敗，勝点19）．名古屋と並ぶ地区2位タイの49得点を挙げた．"
    },
    {
        id: 24, name: "ファジアーノ岡山U-18", type: "ユース",
        prefecture: "岡山県", area: "WEST",
        description: "2026年度WEST第12位（1勝2分19敗，勝点5）．WESTに参加した岡山県唯一のチームで，年間18得点を挙げた．"
    }
];

// 配列の添字とは別に，登録に成功したときだけ次のIDに進める
let nextTeamId = Math.max(0, ...teams.map(team => team.id)) + 1;

// フォームに表示する選択肢を，サーバー側の入力チェックにも使う
const teamOptions = {
    types: ["高校", "ユース"],
    prefectures: [
        "北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県",
        "茨城県", "栃木県", "群馬県", "埼玉県", "千葉県", "東京都", "神奈川県",
        "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県",
        "岐阜県", "静岡県", "愛知県", "三重県", "滋賀県", "京都府", "大阪府",
        "兵庫県", "奈良県", "和歌山県", "鳥取県", "島根県", "岡山県", "広島県", "山口県",
        "徳島県", "香川県", "愛媛県", "高知県", "福岡県", "佐賀県", "長崎県",
        "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県"
    ],
    areas: teamAreas
};

function readTeamForm(body = {}) {
    const data = {};
    for (const key of ["name", "type", "prefecture", "area", "description"]) {
        data[key] = typeof body[key] === "string" ? body[key].trim() : "";
    }
    return data;
}

function getTeamFormError(data) {
    if (!data.name) return "チーム名を入力してください．";
    if (!teamOptions.types.includes(data.type)) return "区分を選択してください．";
    if (!teamOptions.prefectures.includes(data.prefecture)) return "都道府県を選択してください．";
    if (!teamOptions.areas.includes(data.area)) return "所属地区を選択してください．";
    if (!data.description) return "特徴・実績を入力してください．";
    return "";
}

// チームの一覧表示
app.get("/teams", (req, res) => {
    res.render("teams", { data: teams, areas: teamAreas });
});

// create が配列の添字として扱われないように，/teams/:number より先に定義する
app.get("/teams/create", (req, res) => {
    res.render("teams_create", { data: {}, choices: teamOptions, error: "" });
});

// チームの新規登録処理
app.post("/teams", (req, res) => {
    const data = readTeamForm(req.body);
    const error = getTeamFormError(data);
    if (error) {
        return res.status(400).render("teams_create", { data, choices: teamOptions, error });
    }

    teams.push({ id: nextTeamId, ...data });
    nextTeamId++;
    res.redirect("/teams");
});

// URLのnumberはチームIDではなく，配列全体の添字
function getTeam(number) {
    if (!/^\d+$/.test(number)) {
        return undefined;
    }
    return teams[Number(number)];
}

// チームの詳細表示
app.get("/teams/:number", (req, res) => {
    const team = getTeam(req.params.number);
    if (!team) {
        return res.status(404).send("チームが見つかりません");
    }

    res.render("teams_detail", { data: team, number: Number(req.params.number) });
});

// チームの編集画面
app.get("/teams/edit/:number", (req, res) => {
    const team = getTeam(req.params.number);
    if (!team) {
        return res.status(404).send("チームが見つかりません");
    }

    res.render("teams_edit", {
        data: team,
        number: Number(req.params.number),
        choices: teamOptions,
        error: ""
    });
});

// チームの削除処理
app.post("/teams/delete/:number", (req, res) => {
    const team = getTeam(req.params.number);
    if (!team) {
        return res.status(404).send("チームが見つかりません");
    }

    // 詳細画面を開いた後に配列の添字がずれても，別のチームを削除しない
    if (!req.body || req.body.id !== String(team.id)) {
        return res.status(409).send("一覧に戻ってチームを選び直してください");
    }

    teams.splice(Number(req.params.number), 1);
    res.redirect("/teams");
});

// チームの更新処理
app.post("/teams/update/:number", (req, res) => {
    const team = getTeam(req.params.number);
    if (!team) {
        return res.status(404).send("チームが見つかりません");
    }

    // 編集中に配列の添字がずれた場合は，別のチームを更新しない
    if (!req.body || req.body.id !== String(team.id)) {
        return res.status(409).send("一覧に戻ってチームを選び直してください");
    }

    const data = readTeamForm(req.body);
    const error = getTeamFormError(data);
    if (error) {
        return res.status(400).render("teams_edit", {
            data: { id: team.id, ...data },
            number: Number(req.params.number),
            choices: teamOptions,
            error: error
        });
    }

    // readTeamFormで読み取った5項目だけを上書きし，チームIDは保持する
    Object.assign(team, data);
    res.redirect("/teams");
});

app.listen(8080);