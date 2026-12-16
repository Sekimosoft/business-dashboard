"use client";

import { sampleChannel, formatCurrency, formatNumber, t } from "@/lib/i18n";
import { useLocale } from "@/lib/locale-context";
import type { ChannelBreakdownPoint } from "@/lib/types";

type ChannelBreakdownProps = {
  imported?: boolean;
  channels: ChannelBreakdownPoint[];
  activeChannel?: string;
  onChannelSelect: (channel?: string) => void;
};

export function ChannelBreakdown({ imported, channels, activeChannel, onChannelSelect }: ChannelBreakdownProps) {
  const { locale } = useLocale();

  if (channels.length === 0) {
    return (
      <section className="panel channelPanel">
        <h2>{t(locale, "channelBreakdownTitle")}</h2>
        <p className="emptyText">{t(locale, "emptyBody")}</p>
      </section>
    );
  }

  const maxLeads = Math.max(...channels.map((item) => item.leads), 1);

  return (
    <section className="panel channelPanel">
      <div className="panelHeader">
        <h2>{t(locale, "channelBreakdownTitle")}</h2>
        <button
          className={!activeChannel ? "active mini" : "mini"}
          type="button"
          onClick={() => onChannelSelect(undefined)}
        >
          {t(locale, "allChannels")}
        </button>
      </div>
      <p className="hint">{t(locale, "drillHint")}</p>
      <div className="channelList">
        {channels.map((item) => {
          const width = (item.leads / maxLeads) * 100;
          const selected = activeChannel === item.channel;

          return (
            <button
              type="button"
              className={`channelRow ${selected ? "selected" : ""}`}
              key={item.channel}
              onClick={() => onChannelSelect(item.channel)}
            >
              <span className="channelName">{imported ? item.channel : sampleChannel(locale, item.channel)}</span>
              <span className="barTrack">
                <span className="barFill" style={{ width: `${Math.max(width, 8)}%` }} />
              </span>
              <span className="channelValues">
                {formatNumber(locale, item.leads)} / {formatCurrency(locale, item.revenue)}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
