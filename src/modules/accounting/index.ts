// Public surface of the accounting module (#43). Server-only except the client components it names.
// Requests writes its lines through the `record…` functions, inside its own transactions;
// accounting never imports requests.

export { AccountingOnly, AccountsList, AccountView } from "./ui/pages";
export { CounterpartyPicker, type PickerChoice } from "./ui/counterparty-picker";
export {
  changeSupplier,
  counterpartyExists,
  forecastPayee,
  listCounterparties,
  readAccountingReceiptForViewer,
  recordPaidOrder,
  recordRefundCut,
  reverseOrderShares,
  warehouseCounterparties,
  type AccountingTx,
  type CounterpartyChoice,
  type PaidOrder,
  type PayeeForecastView,
} from "./service";
