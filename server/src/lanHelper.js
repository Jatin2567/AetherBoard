import os from 'os';

/**
 * Discovers the host machine's Local Area Network (LAN) IP addresses.
 * Prioritizes active Wi-Fi and Ethernet interfaces over virtual hypervisors.
 */
export function getLanAddresses() {
  const interfaces = os.networkInterfaces();
  const addresses = [];

  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // Filter for IPv4 and non-internal (not 127.0.0.1)
      if (iface.family === 'IPv4' && !iface.internal) {
        const isVirtual = name.toLowerCase().includes('vbox') || 
                          name.toLowerCase().includes('vmware') || 
                          name.toLowerCase().includes('hyper-v') || 
                          name.toLowerCase().includes('vethernet');
        addresses.push({
          interface: name,
          ip: iface.address,
          isVirtual
        });
      }
    }
  }

  return addresses;
}

export function getPrimaryLanIp() {
  const addresses = getLanAddresses();
  if (addresses.length === 0) return 'localhost';

  // Prefer physical Wi-Fi or non-virtual 192.168.1 / 192.168.0 / 10.* subnets
  const wifiOrEth = addresses.find(a => 
    !a.isVirtual && (a.interface.toLowerCase().includes('wi-fi') || a.interface.toLowerCase().includes('wlan') || a.ip.startsWith('192.168.1.') || a.ip.startsWith('192.168.0.'))
  );

  if (wifiOrEth) return wifiOrEth.ip;

  const physical = addresses.find(a => !a.isVirtual);
  if (physical) return physical.ip;

  return addresses[0].ip;
}
