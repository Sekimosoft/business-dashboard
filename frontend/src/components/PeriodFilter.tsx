"use client";

import { sampleChannel, t } from "@/lib/i18n";
import { useLocale } from "@/lib/locale-context";
import type { PeriodPreset } from "@/lib/types";

type PeriodFilterProps = {
  selectedPeriod: PeriodPreset;
  onPeriodChange: (period: PeriodPreset) => void;
  channels: string[];
  selectedChannel?: string;
  onChannelChange: (channel?: string) => void;
};

export function PeriodFilter({
  selectedPeriod,
  onPeriodChange,
  channels,
  selectedChannel,
  onChannelChange,
}: PeriodFilterProps) {
  const { locale } = useLocale();

  const presets: Array<{ value: PeriodPreset; label: string }> = [
    { value: 7, label: t(locale, "last7") },
    { value: 30, label: t(locale, "last30") },
    { value: 90, label: t(locale, "last90") },
  ];

  return (
    <section className="panel periodFilter">
      <div>
        <p className="label">{t(locale, "periodLabel")}</p>
        <div className="segmentedControl">
          {presets.map((preset) => (
            <button
              key={preset.value}
              type="button"
              className={preset.value === selectedPeriod ? "active" : ""}
              onClick={() => onPeriodChange(preset.value)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="label">{t(locale, "channelLabel")}</p>
        <select
          value={selectedChannel ?? ""}
          onChange={(event) => onChannelChange(event.target.value || undefined)}
        >
          <option value="">{t(locale, "allChannels")}</option>
          {channels.map((channel) => (
            <option key={channel} value={channel}>
              {sampleChannel(locale, channel)}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}
