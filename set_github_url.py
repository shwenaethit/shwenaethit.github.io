#!/usr/bin/env python3
"""
GitHub Pages Link Preview (og:image / og:url) ကို တစ်ချက်တည်း အလိုအလျောက် ပြင်ပေးမည့် Script
အသုံးပြုပုံ:
  python set_github_url.py https://YOUR_USERNAME.github.io/YOUR_REPO_NAME
"""
import sys, glob

OLD = "https://YOUR_GITHUB_USERNAME.github.io/YOUR_REPO_NAME"

if len(sys.argv) < 2:
    new_url = input("သင့် GitHub Pages URL ထည့်ပါ (ဥပမာ https://htetko.github.io/wedding-demo): ").strip().rstrip("/")
else:
    new_url = sys.argv[1].strip().rstrip("/")

if not new_url.startswith("http"):
    print("URL သည် https:// ဖြင့် စတင်ရပါမည်။")
    sys.exit(1)

count = 0
for html_file in sorted(glob.glob("*.html")):
    with open(html_file, "r", encoding="utf-8") as f:
        txt = f.read()
    if OLD in txt:
        txt = txt.replace(OLD, new_url)
        with open(html_file, "w", encoding="utf-8") as f:
            f.write(txt)
        count += 1
        print(f"Updated: {html_file}")

print(f"\nပြီးပါပြီ! HTML ဖိုင် {count} ဖိုင်လုံး၏ Link Preview URL များကို {new_url} သို့ ပြောင်းလဲပြီးပါပြီ။")
