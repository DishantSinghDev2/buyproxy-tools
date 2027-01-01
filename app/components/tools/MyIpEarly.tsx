import { MY_IP, type MyIpStrings } from '../../i18n/tool-strings'
import { COPY_BUTTON, EARLY_IP_ID, IP_HEADING, IP_ROW, IP_TEXT, IP_VERSION } from '../../lib/my-ip-view'
import EarlyFetch from '../EarlyFetch'

/**
 * Starts the My IP lookup while the page loads and shows the address the moment it arrives, before React is running.
 * It fills the empty box MyIpTool renders for it; MyIpTool then replaces it with the full result. The invisible button
 * keeps the address where it will be once the real copy button appears.
 */
export default function MyIpEarly({ t = MY_IP }: { t?: MyIpStrings }) {
  const s = (value: string) => JSON.stringify(value).replace(/</g, '\\u003c')
  const onData = `function(d){var b=document.getElementById(${s(EARLY_IP_ID)});if(!b||!d.clientIp)return;`
    + `function e(n,c,x){var o=document.createElement(n);o.className=c;if(x)o.textContent=x;return o}`
    + `var r=e("div",${s(IP_ROW)});r.append(e("span",${s(IP_TEXT)},d.clientIp),e("span",${s(`${COPY_BUTTON} invisible`)},"⧉"));`
    + `var h=e("p",${s(IP_HEADING)},${s(t.heading)});h.append(" ",e("span",${s(IP_VERSION)},d.clientIp.indexOf(":")<0?"IPv4":"IPv6"));`
    + `b.append(h,r)}`
  return <EarlyFetch url="/api/my-ip" onData={onData} />
}
