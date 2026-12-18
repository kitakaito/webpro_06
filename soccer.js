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
app.listen(8080);