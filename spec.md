
# マンチェスター・ユナイテッド選手情報管理システム

## 1. 開発対象

マンチェスター・ユナイテッドの選手情報をまとめたWebページを作成する．

選手を一覧で表示し，名前をクリックすると背番号やポジション，国籍などの詳しい情報を確認できるようにする．また，選手の新規登録や情報の変更，削除ができるようにする．

## 2. ページ構成・ページ遷移

### ページ構成

| ページ・処理 | メソッド | URL | 内容 |
|---|---|---|---|
| 選手一覧 | GET | /players | 選手の一覧を表示する |
| 選手詳細 | GET | /players/:number | 選手の詳しい情報を表示する |
| 選手登録 | GET | /players/create | 新しい選手の情報を入力する |
| 登録処理 | POST | /players | 選手を追加して一覧に戻る |
| 選手編集 | GET | /players/edit/:number | 選手の情報を編集する |
| 更新処理 | POST | /players/update/:number | 情報を更新して一覧に戻る |
| 削除処理 | GET | /players/delete/:number | 選手を削除して一覧に戻る |

### ページ遷移図


```mermaid
stateDiagram-v2
    [*] --> 一覧表示
    一覧表示 : GET /players
    詳細表示 : GET /players/:number
    新規登録 : GET /players/create
    登録処理 : POST /players
    編集画面 : GET /players/edit/:number
    更新処理 : POST /players/update/:number
    削除処理 : GET /players/delete/:number

    一覧表示 --> 詳細表示 : 選手名をクリック
    一覧表示 --> 新規登録 : 新規登録
    新規登録 --> 登録処理 : 登録
    登録処理 --> 一覧表示 : リダイレクト
    詳細表示 --> 編集画面 : 編集
    編集画面 --> 更新処理 : 更新
    更新処理 --> 一覧表示 : リダイレクト
    詳細表示 --> 削除処理 : 削除
    削除処理 --> 一覧表示 : リダイレクト
```


## 3. データ構造（スキーマ）

| 項目名 | 型 | 内容 |
|---|---|---|
| id | 数値 | 選手ID |
| name | 文字列 | 選手名 |
| shirt_number | 数値 | 背番号 |
| position | 文字列 | ポジション |
| nationality | 文字列 | 国籍 |

選手の情報はJavaScriptの配列にまとめて管理する．

## 4. 機能の詳細

### GET /players

選手の一覧を表示する．選手名をクリックすると詳細画面に移動する．

### GET /players/:number

配列の添字を指定し，該当する選手の詳細情報を表示する．

### GET /players/create

新しい選手の情報を入力する画面を表示する．

### POST /players

入力された選手の情報を配列に追加し，一覧画面に戻る．

### GET /players/edit/:number

指定した選手の現在の情報を入力欄に表示し，編集できるようにする．

### POST /players/update/:number

入力された情報で選手のデータを更新し，一覧画面に戻る．

### GET /players/delete/:number

指定した選手のデータを配列から削除し，一覧画面に戻る．

URLに含まれるnumberは配列の添字を表し，選手IDや背番号とは異なる．
