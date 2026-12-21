"""Tap the on-screen element whose text or description contains the given words (emulator smoke test)."""
import re, subprocess, sys, time
want = sys.argv[1]
for attempt in range(5):
    subprocess.run(['adb', 'shell', 'uiautomator', 'dump', '/sdcard/ui.xml'], capture_output=True)
    xml = subprocess.run(['adb', 'shell', 'cat', '/sdcard/ui.xml'], capture_output=True, text=True).stdout
    for node in re.findall(r'<node [^>]*>', xml):
        label = ' '.join(re.findall(r'(?:text|content-desc)="([^"]*)"', node))
        b = re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', node)
        if want in label and b:
            x1, y1, x2, y2 = map(int, b.groups())
            subprocess.run(['adb', 'shell', 'input', 'tap', str((x1 + x2) // 2), str((y1 + y2) // 2)])
            print(f'tapped "{label[:40]}"')
            sys.exit(0)
    time.sleep(2)
print(f'not found: {want}')
sys.exit(1)
