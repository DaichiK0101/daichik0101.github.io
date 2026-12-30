# Daichi Kato｜研究者個人サイトの編集方針

対象は [DaichiK0101/daichik0101.github.io](https://github.com/DaichiK0101/daichik0101.github.io) の al-folio サイト。公開先は https://daichik0101.github.io/ 。

## 編集と公開

- 日常の編集は最新の `main` を起点にする。現在のファイルと未反映の変更を確認し、他の編集を上書きしない。
- 「修正して」「反映して」「本番に入れて」は、指定された範囲を編集して `main` に保存する。プレビューの依頼では、内容を確認できる状態にして公開を保留する。
- 「公開して」「一般公開して」など、公開する意思が明確な場合だけ公開する。公開に関する質問や相談では公開処理を実行しない。
- リポジトリは Public。ブランチ、履歴、Actions のログや成果物も外部から参照され得る。未発表の研究、私的な連絡先、未許諾の図版は載せない。顔写真や直接の連絡先は公開の指定がある場合に扱う。

## 内容とデザイン

- al-folio のシンプルなレイアウトを保つ。英語を基本とし、Research には日本語の説明を併記する。
- 略歴・所属・受賞・講演は本人の指示と大学・研究室の公開情報で確認する。既存の Wix サイトは過去の記録として扱う。
- 論文は出版社の書誌情報を確認し、`_bibliography/papers.bib` に DOI の重複なく登録する。著者順、化学式、掲載年、巻、ページまたは論文番号を照合する。
- ページ本体は `_pages/`。代表論文と最新ニュースは `_pages/about.html`、ニュース一覧は `_pages/news.html`。関連するページも合わせて更新する。
- 変更後はリンク、画像、化学式、スマホ幅の表示、ビルド結果を確認する。報告では変更点、確認できた範囲、公開状態を区別する。

## 手動公開の手順

1. [Actions](https://github.com/DaichiK0101/daichik0101.github.io/actions/workflows/deploy.yml) で対象コミットとビルド結果を確認する。通常の更新では `build` で確認用の `site-preview` を生成し、`publish` をスキップする。
2. 公開指示があったら、レビュー済みの版と `main` の最新コミットが一致することを確認する。Settings → Pages の Source は GitHub Actions のままにする。ブランチからの自動公開に変更しない。
3. Build site and publish manually → Run workflow で `main` を選び、`Publish this main revision to GitHub Pages` にチェックを入れて実行する。チェックを外した手動実行はビルドのみ。
4. 公開URLで実際に反映された内容と主要リンクを確認し、公開したコミットを報告する。ビルド成功だけで公開済みとは判断しない。
