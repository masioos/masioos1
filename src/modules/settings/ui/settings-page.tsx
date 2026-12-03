import { toJalaliText } from "@/lib/jalali";
import { getAccountingStart, getGatewayTaxPercent, getSupportPhone } from "../service";
import { AccountingStartForm, GatewayTaxForm, SettingsForm } from "./settings-form";

export async function SettingsEditor() {
  const [phone, tax, start] = await Promise.all([getSupportPhone(), getGatewayTaxPercent(), getAccountingStart()]);
  return (
    <div className="flex flex-col gap-10">
      <SettingsForm supportPhone={phone ?? ""} />
      <GatewayTaxForm percent={tax} />
      <AccountingStartForm start={start ? toJalaliText(start) : ""} />
    </div>
  );
}
