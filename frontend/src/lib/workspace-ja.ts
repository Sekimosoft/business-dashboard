import { useLocale } from "./locale-context";
const messages: Record<string,string> = {
  "Project resources": "関連リンク",
  "Technology Stack · Next.js, TypeScript, Python, FastAPI": "使用技術・Next.js、TypeScript、Python、FastAPI",
  "Back to Sekimosoft": "Sekimosoftに戻る",
  "Discuss Your Project": "開発を相談する",
  "Workspace": "作業画面",
  "Review & Create Lead": "確認して案件を登録",
  "Try it in 3 steps": "3ステップで体験",
  "1. Analyze a sample inquiry. 2. Review and save a lead. 3. Qualify it and export your pipeline.": "1. サンプルを分析　2. 案件を確認・保存　3. 見込み度を判定し商談を出力",
  "Search": "検索",
  "Status": "状態",
  "of": "/",
  "leads": "件",
  "Call": "電話",
  "Sample instructions": "サンプルの使い方",
  "Try it in 3 steps · No sign-up required": "3ステップで体験・登録不要",
  "Working… The sample service may take a minute to start.": "処理中です。初回起動には1分程度かかる場合があります。",
  "If the service is starting, wait a moment and retry.": "起動中の場合は少し待って再試行してください。",
  "Use fictional data only.": "架空のデータのみご利用ください。",
  "Delete": "削除",
  "Export CSV": "CSV出力",
  "INTERACTIVE DEMO / V2": "体験デモ / V2",
  "Export": "出力",
  "Saved": "保存済み",
  "active": "有効",
  "Switch to": "変更先",
  "Change": "変更",
  "Paid": "支払済み",
  "Unknown error": "不明なエラー",
  "Data source": "データソース",
  "Sample dashboard": "サンプル分析",
  "CSV workspace": "CSV管理",
  "Synthetic sales data · Sample period ends April 30, 2026.": "架空の売上データ・対象期間は2026年4月30日までです。",
  "Compare 30 days with the prior period.": "30日間の実績を前期間と比較します。",
  "Switch to 7 days.": "7日間に切り替えます。",
  "Select a channel to inspect individual rows.": "販路を選択して明細を確認します。",
  "· USD": "・米ドル",
  "Browser storage is unavailable. You can still preview a CSV.": "保存領域を利用できません。CSVのプレビューは可能です。",
  "Please try again.": "再試行してください。",
  "Loaded": "読込済み",
  "Sales datasets": "売上データセット",
  "Use fictional sales data only. CSV files go to the demo API for calculations. Saved datasets stay in this browser until deleted or site data is cleared.": "架空の売上データのみ使用してください。CSVを計算用APIに送ります。削除またはサイトデータの消去までブラウザに保存します。",
  "Import CSV": "CSV取込",
  "Choose a non-empty CSV.": "空でないCSVを選択してください。",
  "Download example CSV": "CSV例をダウンロード",
  "UTF-8 · USD · one row per date and channel": "UTF-8・米ドル・日付と販路ごとに1行",
  "Processing…": "処理中…",
  "Saved in this browser": "ブラウザに保存済み",
  "from this browser?": "をこのブラウザから削除しますか？",
  "Dataset deleted.": "データセットを削除しました。",
  "Saved in this browser.": "ブラウザに保存しました。",
  "Save dataset": "データセットを保存",
  "Search details": "明細検索",
  "Channel or YYYY-MM-DD": "販路またはYYYY-MM-DD",
  "matching rows": "件該当",
  "Process": "処理",
  "Total Leads": "総案件数",
  "Open Opportunities": "進行中",
  "Pipeline Value": "商談金額",
  "High Priority Leads": "高優先度",
  "Won Deals": "成約数",
  "Lost Deals": "失注数",
  "Conversion Rate": "成約率",
  "Qualified": "有望",
  "Contacted": "連絡済み",
  "Proposal": "提案中",
  "Negotiation": "交渉中",
  "Won": "成約",
  "Lost": "失注",
  "high": "高",
  "medium": "中",
  "low": "低",
  "urgent": "緊急",
  "from": "入力キー",
  "to": "出力キー",
  "rule": "変換ルール",
  "Invoice number": "請求書番号",
  "Vendor": "取引先",
  "Issue date": "発行日",
  "Due date": "支払期日",
  "Subtotal": "小計",
  "Tax rate (%)": "税率（%）",
  "Tax": "税額",
  "Total": "合計",
  "Description": "品目",
  "Qty": "数量",
  "Unit price": "単価",
  "Amount": "金額",
  "Complete the invoice number, vendor and customer.": "請求書番号・取引先・顧客を入力してください。",
  "Enter a three-letter currency code.": "通貨コードを英字3文字で入力してください。",
  "Check issue and due dates (YYYY-MM-DD).": "発行日と支払期日を確認してください（YYYY-MM-DD）。",
  "No line items found. Add them to reconcile this invoice.": "照合する明細を追加してください。",
  "Line amounts must equal the subtotal.": "明細金額の合計と小計が一致しません。",
  "Tax rate missing. Enter 0 only if tax-free.": "税率を入力してください。非課税の場合のみ0を指定します。",
  "Tax does not match subtotal × rate.": "税額が小計×税率と一致しません。",
  "Subtotal plus tax must equal total.": "小計と税額の和が合計と一致しません。",
  "Validation": "検証",
  "Enabled": "有効",
  "Disabled": "無効",
  "Cancellations": "解約数",
  "Name": "名前",
  "Contact": "連絡先",
  "Other": "その他",
  "No results": "該当なし",
  "Create": "作成",
  "Update": "更新",
  "Sales": "営業",
  "Succeeded": "成功",
  "Copy": "コピー",
  "Already imported": "取込済み"
};
export function translate(text:string):string{
 const key=text.trim().replace(/\s+/g," ");
 if(Object.prototype.hasOwnProperty.call(messages,key))return messages[key];
 if(/^Line \d+: check description/.test(key))return key.split(":")[0].replace("Line ","")+"行目：品目と数量×単価をご確認ください。";
 if(key.startsWith("Missing or invalid:"))return key.replace("Missing or invalid:", "未入力または無効：");
 if(key.endsWith(" must be numeric"))return key.replace(" must be numeric","は数値で入力してください");

 if(/^(Unexpected token|Unexpected end of JSON|Failed to execute .json.|Load failed|NetworkError)/i.test(key))return "サーバーの応答を読み取れませんでした。再試行してください。";
 if(key==="Failed to fetch"||key==="Network Error")return "通信できませんでした。接続を確認して再試行してください。";
 if(key==="Unknown error")return "予期しないエラーが発生しました。";
 if(key.startsWith("Invalid event "))return key.split(" ")[2]+" イベントにeventId、対応するeventType、payloadオブジェクトが必要です。取込は行いませんでした。";
 if(key.startsWith("Expected header "))return "先頭行を次の形式にしてください："+key.slice(16);
 if(key.startsWith("API request failed:"))return key.replace("API request failed:","API通信に失敗しました：");
 if(key==="Expected at least one sales row")return "売上データを1行以上入力してください。";
 if(key==="Unable to process CSV. Check the file and try again.")return "CSVを処理できません。内容を確認してください。";
 if(key.includes("encoded data was not valid"))return "UTF-8のCSVを選択してください。";
 const problem=key.match(/^Line (\d+): (.+)$/);
 if(problem){
   const reasons:Record<string,string>={
    "expected six columns":"6列で入力してください。",
    "expected a valid YYYY-MM-DD date":"日付はYYYY-MM-DD形式で入力してください。",
    "missing or invalid channel":"販路を確認してください。",
    "duplicate date and channel":"日付と販路が重複しています。",
    "expected nonnegative integer counts":"件数は0以上の整数を指定してください。",
    "expected won <= qualified <= leads":"成約数≦有望案件数≦見込み客数にしてください。",
    "invalid revenue amount":"売上金額を確認してください。",
    "malformed CSV":"CSV形式を確認してください。"
   };
   return problem[1]+"行目："+(reasons[problem[2]]??"入力内容を確認してください。");
 }
 if(key.startsWith("Loaded "))return key.replace("Loaded ","読込完了 ").replace(/ rows$/," 行");
 return text;
}
export function useCopy(){
 const {locale}=useLocale();
 return (value:string)=>locale==="ja"?translate(value):value;
}
