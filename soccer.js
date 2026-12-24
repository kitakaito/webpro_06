"use strict";

const express = require("express");
const app = express();

app.set("view engine", "ejs");
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: true }));

// マンチェスター・ユナイテッドの選手データ
let players = [
    {
        id: 1,
        name: "テスト選手",
        shirt_number: 10,
        position: "MF",
        nationality: "イングランド"
    }
];
// 次に登録する選手のID
let nextPlayerId = Math.max(0, ...players.map(player => player.id)) + 1;

// 選手の新規登録画面
app.get("/players/create", (req, res) => {
    res.render("players_create");
});

// 選手の新規登録処理
app.post("/players", (req, res) => {
    players.push({
        id: nextPlayerId,
        name: req.body.name,
        shirt_number: Number(req.body.shirt_number),
        position: req.body.position,
        nationality: req.body.nationality
    });

    nextPlayerId++;
    res.redirect("/players");
});

app.get("/players/:number", (req, res) => {
    const number = Number(req.params.number);
    res.render("players_detail", {
        data: players[number],
        number: number
    });
});


// 選手の一覧表示
app.get("/players", (req, res) => {
    res.render("players", { data: players });
});

// 選手情報の編集画面
app.get("/players/edit/:number", (req, res) => {
    const number = Number(req.params.number);

    if (!players[number]) {
        return res.status(404).send("選手が見つかりません");
    }

    res.render("players_edit", {
        data: players[number],
        number: number
    });
});

// 選手情報の更新処理
app.post("/players/update/:number", (req, res) => {
    const number = Number(req.params.number);
    const player = players[number];

    if (!player) {
        return res.status(404).send("選手が見つかりません");
    }

    player.name = req.body.name;
    player.shirt_number = Number(req.body.shirt_number);
    player.position = req.body.position;
    player.nationality = req.body.nationality;

    res.redirect("/players");
});

// 選手の削除処理
app.post("/players/delete/:number", (req, res) => {
    const number = Number(req.params.number);
    const player = players[number];

    if (!player) {
        return res.status(404).send("選手が見つかりません");
    }

    if (!req.body || player.id !== Number(req.body.id)) {
        return res.status(409).send("一覧に戻って選手を選び直してください");
    }

    players.splice(number, 1);
    res.redirect("/players");
});
app.listen(8080);