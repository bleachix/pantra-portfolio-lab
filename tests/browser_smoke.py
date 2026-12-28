"""Optional browser smoke test: pip install playwright; playwright install chromium."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

url=os.getenv("PORTFOLIO_URL","http://127.0.0.1:8767")
screens=Path(os.getenv("SCREEN_DIR","/tmp/pantra-test"));screens.mkdir(exist_ok=True,parents=True)
with sync_playwright() as p:
    options={"headless":True}
    if os.getenv("CHROMIUM_PATH"):options["executable_path"]=os.environ["CHROMIUM_PATH"]
    browser=p.chromium.launch(**options)
    page=browser.new_page(viewport={"width":1440,"height":1050},accept_downloads=True)
    errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(url);page.screenshot(path=str(screens/"home.png"),full_page=True)
    page.get_by_role("button",name="Construction Lab starten").click()
    page.locator("#demo-doc").click()
    page.locator("#doc-result").wait_for(state="visible")
    assert "Widersprüchliche Angabe: Projektnummer" in page.locator("#findings").inner_text()
    page.locator("#query").fill("Leistungsverzeichnis Projektnummer")
    page.locator("#search-doc").click()
    page.locator("#search-results .source").first.wait_for()
    with page.expect_download() as d:page.locator("#export-doc").click()
    assert d.value.suggested_filename=="baupruefung.csv"
    page.screenshot(path=str(screens/"construction.png"),full_page=True)
    page.locator('[data-view="process"]').click()
    page.locator("#process-result").wait_for(state="visible")
    assert "60 → 33 min" in page.locator("#proc-kpis").inner_text()
    with page.expect_download() as d:page.locator("#bpmn-after").click()
    assert d.value.suggested_filename=="soll_prozess.bpmn"
    page.screenshot(path=str(screens/"process.png"),full_page=True)
    page.locator('[data-view="dashboard"]').click()
    page.locator("#dash-result").wait_for(state="visible")
    page.locator("#start-month").select_option("2026-12")
    page.wait_for_timeout(500)
    assert "54.500" in page.locator("#dash-kpis").inner_text()
    page.locator("#growth").evaluate("(el) => {el.value=10; el.dispatchEvent(new Event('input'));}")
    page.wait_for_timeout(500)
    assert "5.450" in page.locator("#scenario").inner_text()
    page.locator("#demo-dashboard").click()
    page.wait_for_timeout(500)
    with page.expect_download() as d:page.locator("#export-dashboard").click()
    assert d.value.suggested_filename=="performance_powerbi.csv"
    page.screenshot(path=str(screens/"dashboard.png"),full_page=True)
    page.set_viewport_size({"width":390,"height":844});page.screenshot(path=str(screens/"mobile.png"),full_page=True)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+2")
    assert not errors,errors
    browser.close()
print("Browser smoke test passed.")
