import { useEffect, useState } from 'react';

let _showToast: ((msg: string, dur?: number) => void) | null = null;

export function notif(msg: string, dur = 4000) {
  _showToast?.(msg, dur);
}

export function Toast() {
  const [visible, setVisible] = useState(false);
  const [msg, setMsg] = useState('');
  const [timer, setTimer] = useState<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    _showToast = (message, dur = 4000) => {
      setMsg(message);
      setVisible(true);
      if (timer) clearTimeout(timer);
      const t = setTimeout(() => setVisible(false), dur);
      setTimer(t);
    };
    return () => { _showToast = null; };
  }, []);

  return (
    <div className={`notif-toast${visible ? ' visible' : ''}`}>
      {msg}
    </div>
  );
}
