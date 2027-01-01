"""Test synthetic references and reviewed public assets without private documents."""
import hashlib
import importlib.util
import json
import re
from contextlib import redirect_stdout
from io import StringIO
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location(
    "public_content", Path(__file__).resolve().parents[1] / "scripts/check-public-content.py"
)
guard = importlib.util.module_from_spec(spec)
spec.loader.exec_module(guard)

PLAY = "https://play.google.com/store/apps/details?id=kr.co.alexsoft.gracetogether"
LINK = "[그레이스 건강동행](https://alexsoft.co.kr/work/#care-app)"


def json_ld(fields):
    return '<script type="application/ld+json">{' + fields + '}</script>'


class PublicContentBoundaryTests(unittest.TestCase):
    def test_removed_path_and_aliases_are_rejected(self):
        for path in ("grace-together/index.html", "backup/GraceTogether.html", "docs/grace_together.md"):
            with self.subTest(path=path):
                self.assertIn("private path", guard.violations(path, b"placeholder"))

    def test_private_backups_are_rejected(self):
        self.assertIn("private path", guard.violations(".private/export.zip", b"archive"))

    def test_links_and_renamed_text_are_rejected(self):
        for text in (b'<a href="/grace-together/demo/">review</a>', b"GraceTogether", "건강동행".encode()):
            with self.subTest(text=text):
                self.assertIn("private project content or reference", guard.violations("notes.html", text))

    def test_renamed_binary_is_rejected_by_fingerprint(self):
        data = b"synthetic private asset"
        with patch.object(guard, "PRIVATE_HASHES", {hashlib.sha256(data).hexdigest()}):
            self.assertIn("removed private file fingerprint", guard.violations("assets/renamed.bin", data))

    def test_center_portfolio_and_booking_are_allowed(self):
        for path, data in (("assets/grace-site.webp", b"public center portfolio image"),
                           ("index.html", b'<a href="https://cal.com/alexsoft-hq/consultation">Book</a>')):
            with self.subTest(path=path):
                self.assertEqual([], guard.violations(path, data))

    def test_fingerprints_cover_known_current_and_historical_files(self):
        self.assertEqual(49, len(guard.PRIVATE_HASHES))
        self.assertTrue(all(len(value) == 64 for value in guard.PRIVATE_HASHES))

    def test_reviewed_app_copy_and_store_links(self):
        for prefix, name in (("", "그레이스 건강동행"), ("en/", "Grace Together")):
            home = f'<h3>{name}</h3>\n' + json_ld(f'"name": "{name}"')
            work = (f'<h2 id="care-title">{name}</h2>\n'
                    f'<a href="#care-app">{name} <span aria-hidden="true">↗</span></a>\n'
                    f'<a href="{PLAY}" rel="noopener">Google Play</a>\n'
                    + json_ld(f'"@graph": [{{"name":"{name}", "downloadUrl": "{PLAY}"}}]'))
            for path, html in (("index.html", home), ("work/index.html", work)):
                with self.subTest(path=prefix + path):
                    self.assertEqual([], guard.violations(prefix + path, html.encode()))

    def test_names_must_match_page_language_location_and_markup(self):
        name = "<h3>Grace Together</h3>"
        for path in ("index.html", "work/index.html", "en/about/index.html",
                     "en/work/index.html.bak", "docs/readme.md", "script.js", "llms.txt"):
            with self.subTest(path=path):
                self.assertTrue(guard.violations(path, name.encode()))
        for html in ("<h2>그레이스 건강동행</h2>", "<h2>GraceTogether</h2>",
                     "<h2>Grace Together internal</h2>", "<p>Grace Together</p>",
                     "<h2/>Grace Together</h2>", "<a>Grace Together <span broken",
                     f"<!-- {name} -->", f"<script>{name}</script>", f'<div title="{name}">',
                     '<script>{"name":"Grace Together"}</script>',
                     '<script type="application/json">{"name":"Grace Together"}</script>',
                     json_ld('"description":"Grace Together"'), json_ld('"name":"Grace Together",'),
                     name + '<a href="/grace-together/">preview</a>',
                     name + "<!-- 건강동행 -->", name + "\nGrace Together"):
            with self.subTest(html=html):
                self.assertTrue(guard.violations("en/work/index.html", html.encode()))

    def test_store_url_must_be_exact_and_in_an_approved_work_page_field(self):
        for html in (f'<a href="{PLAY}">Play</a>', json_ld(f'"downloadUrl":"{PLAY}"')):
            for path in ("index.html", "en/index.html", "en/work/other.html", "data.json"):
                with self.subTest(path=path, html=html):
                    self.assertTrue(guard.violations(path, html.encode()))
        for html in (PLAY, f'<a href={PLAY}>Play</a>', f'<a data-href="{PLAY}">',
                     f'<a href="{PLAY}&ref=extra">', f'<a href="{PLAY}/internal">',
                     f'<a href="{PLAY}" title="GraceTogether">', f'<script>href="{PLAY}"</script>',
                     json_ld(f'"url":"{PLAY}"'), json_ld(f'"downloadUrl":"{PLAY}#extra"'),
                     json_ld(f'"downloadUrl":"{PLAY}", "notes":"GraceTogether"')):
            with self.subTest(html=html):
                self.assertTrue(guard.violations("work/index.html", html.encode()))

    def test_llms_only_accepts_the_reviewed_markdown_link(self):
        self.assertEqual([], guard.violations("llms.txt", f"\n- {LINK}: 앱 소개\n".encode()))
        self.assertTrue(guard.violations("README.md", LINK.encode()))
        for text in ("그레이스 건강동행", LINK.replace("#care-app", "#preview"),
                     LINK + "\nGraceTogether", "!" + LINK):
            with self.subTest(text=text):
                self.assertTrue(guard.violations("llms.txt", text.encode()))

    def test_reviewed_screenshots_cannot_be_replaced_or_override_private_hashes(self):
        self.assertEqual(4, len(guard.APP_SCREENSHOTS))
        for path, digest in guard.APP_SCREENSHOTS.items():
            with self.subTest(path=path):
                data = (guard.ROOT / path).read_bytes()
                self.assertEqual([], guard.violations(path, data))
                self.assertIn("unreviewed app screenshot", guard.violations(path, b"replacement"))
                with patch.object(guard, "PRIVATE_HASHES", {digest}):
                    self.assertIn("removed private file fingerprint", guard.violations(path, data))

    def test_published_case_matches_reviewed_links_and_images_in_both_languages(self):
        screens = ["/" + path for path in guard.APP_SCREENSHOTS]
        for prefix in ("/", "/en/"):
            with self.subTest(locale=prefix):
                folder = guard.ROOT / prefix.lstrip("/")
                home = (folder / "index.html").read_text(encoding="utf-8")
                work = (folder / "work/index.html").read_text(encoding="utf-8")
                anchor = prefix + "work/#care-app"
                self.assertIn(f'href="{anchor}"', home)
                section = work.split('id="care-app"', 1)[1].split("</section>", 1)[0]
                self.assertIn(f'href="{PLAY}"', section)
                self.assertIn('href="https://gracedaycare.co.kr/app-guide/"', section)
                self.assertIn(f'href="{prefix}diagnosis/?project=care-app#inquiry"', section)
                self.assertEqual(screens, re.findall(r'<img src="([^"]+)"', section))
                for screen in screens:
                    self.assertIn(f'href="{screen}"', section)
                graph = json.loads(re.search(
                    r'<script type="application/ld\+json">(.*?)</script>', work, re.S
                ).group(1))["@graph"]
                listing = next(item for item in graph if item["@type"] == "ItemList")
                entries = listing["itemListElement"]
                self.assertEqual([item["position"] for item in entries], list(range(1, listing["numberOfItems"] + 1)))
                app = next(item["item"] for item in entries if item["item"]["url"].endswith("#care-app"))
                self.assertEqual(app["url"], "https://alexsoft.co.kr" + anchor)
                self.assertEqual(app["downloadUrl"], PLAY)
                self.assertEqual(app["screenshot"], ["https://alexsoft.co.kr" + src for src in screens])

    def test_broken_symlink_blocks_publication(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root / "broken-link").symlink_to("missing-target")
            with patch.object(guard, "ROOT", root), patch.object(
                guard.subprocess, "check_output", return_value=b"broken-link\0"
            ), redirect_stdout(StringIO()):
                self.assertEqual(1, guard.main())


if __name__ == "__main__":
    unittest.main()
