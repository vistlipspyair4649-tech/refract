"""Tap the on-screen element whose text or description contains the given words (emulator smoke test)."""
import re, subprocess, sys, time
# usage: adb_tap.py TEXT        tap it (waits up to ~10 s for it to appear)
#        adb_tap.py --wait TEXT only wait for it (up to ~90 s), e.g. while the app starts
check_only = sys.argv[1] == '--wait'
want = sys.argv[-1]
for attempt in range(45 if check_only else 5):
    subprocess.run(['adb', 'shell', 'uiautomator', 'dump', '/sdcard/ui.xml'], capture_output=True)
    xml = subprocess.run(['adb', 'shell', 'cat', '/sdcard/ui.xml'], capture_output=True, text=True).stdout
    nodes = []
    for node in re.findall(r'<node [^>]*>', xml):
        label = ' '.join(t for t in re.findall(r'(?:text|content-desc)="([^"]*)"', node) if t).strip()
        b = re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', node)
        if b and want in label:
            nodes.append((label != want, len(label), label, b))   # exact match first, then the shortest label
    for _, _, label, b in sorted(nodes, key=lambda n: (n[0], n[1]))[:1]:
            if check_only:
                print(f'found "{want}"')
                sys.exit(0)
            x1, y1, x2, y2 = map(int, b.groups())
            subprocess.run(['adb', 'shell', 'input', 'tap', str((x1 + x2) // 2), str((y1 + y2) // 2)])
            print(f'tapped "{label[:40]}"')
            sys.exit(0)
    time.sleep(2)
print(f'not found: {want}')
sys.exit(1)
