# TODOアプリ V1 実装手順書

## 1. 開発準備

- feature/todo-v1ブランチで作業する。
- 要件定義書と設計書を確認する。
- 既存のExpressとDB接続設定を利用する。
- DATABASE_URLが設定されていることを確認する。

## 2. データベースの実装

- sql/todo/001_create_todo_tasks.sqlを作成する。
- NeonのSQL EditorでSQLを実行する。
- todo_tasksテーブルを作成する。
- テーブルのカラムと制約を確認する。
- 既存のテーブルやデータは削除しない。

## 3. データベース操作の実装

src/apps/todo/repository.tsを作成する。

以下の処理を実装する。

- TODO一覧取得
- TODO新規登録
- TODO完了状態更新
- TODO削除

既存のdb.tsを使用する。
SQLはパラメーター化して実行する。

## 4. REST APIの実装

src/apps/todo/routes.tsを作成する。

以下のAPIを実装する。

- GET /api/v1/todos
- POST /api/v1/todos
- PATCH /api/v1/todos/:id
- DELETE /api/v1/todos/:id

入力値の検証とエラー処理を実装する。
JSONの形式は授業の共通仕様に従う。

## 5. フロントエンドの実装

以下のファイルを作成する。

- views/todo/index.ejs
- public/todo/style.css
- public/todo/app.js

EJSでTODO画面を作成する。
CSSで画面のデザインを整える。
JavaScriptのFetch APIでREST APIと通信する。

以下の画面操作を実装する。

- TODO一覧表示
- TODO登録
- 完了状態の切り替え
- TODO削除
- 0件時のメッセージ表示
- エラーメッセージ表示

## 6. Expressへの組み込み

index.tsに以下の設定を追加する。

- JSONリクエストの受け取り設定
- TODO画面のルーティング
- TODO APIのルーティング

既存のトップページとDB接続確認APIを維持する。

## 7. ローカル動作確認

npm run buildでコンパイルする。
npm run devでサーバーを起動する。

以下のURLで確認する。

- http://localhost:3000/
- http://localhost:3000/api/db-check
- http://localhost:3000/todo
- http://localhost:3000/api/v1/todos

正常系と異常系のテストを実施する。
再読み込み後もデータが維持されることを確認する。

## 8. GitHubへの反映

- git statusで変更内容を確認する。
- git addで変更ファイルを登録する。
- git commitで変更内容を記録する。
- git pushで作業ブランチに反映する。
- .envが含まれていないことを確認する。

## 9. Vercel Previewでの確認

- 作業ブランチのデプロイ結果を確認する。
- Preview URLでTODO画面を開く。
- CSSとJavaScriptの読み込みを確認する。
- REST APIとDB接続を確認する。
- TODOの4機能を確認する。

## 10. Pull Requestの作成

- base: main
- compare: feature/todo-v1

変更内容とテスト結果を記載する。
問題がないことを確認してmainにマージする。

## 11. 本番環境での確認

VercelのProduction環境で動作確認する。
既存機能とTODOの4機能を確認する。

PreviewとProductionは同じDBを使用するため、
架空のテストデータのみを使用する。

## 12. テスト結果の記録

docs/todo/04_test_results.mdに以下を記録する。

- テスト実施日
- テスト対象
- 実行環境
- 期待される結果
- 実際の結果
- 合否
- 発生したエラー
- 修正内容
- Preview URL
- Production URL
- Pull Request URL

未実施のテストは未実施と記録する。
