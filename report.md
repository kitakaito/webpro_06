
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
flowchart TD
    A["選手一覧 /players"]
    B["選手詳細 /players/:number"]
    C["選手登録 /players/create"]
    D["選手編集 /players/edit/:number"]
    E["登録処理 POST /players"]
    F["更新処理 POST /players/update/:number"]
    G["削除処理 GET /players/delete/:number"]

    A -->|選手名をクリック| B
    B -->|一覧へ戻る| A
    A -->|新規登録| C
    C -->|登録| E
    E --> A
    B -->|編集| D
    D -->|更新| F
    F --> A
    B -->|削除| G
    G --> A
    C -->|一覧へ戻る| A
    D -->|一覧へ戻る| A
```

## 3. データ構造（スキーマ）

| 項目名 | 型 | 内容 |
|---|---|---|
| id | 数値 | 選手ID |
| name | 文字列 | 選手名 |
| number | 数値 | 背番号 |
| position | 文字列 | ポジション |
| nationality | 文字列 | 国籍 |

選手の情報はJavaScriptの配列にまとめて管理する．
