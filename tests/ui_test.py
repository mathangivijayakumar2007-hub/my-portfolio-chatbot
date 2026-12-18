import asyncio, json, sys
from playwright.async_api import async_playwright

URL = "http://localhost:8765/index.html"
SHOTS = "/home/claude/shots"

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        results = []
        for label, ctx_args in [
            ("desktop", dict(viewport={"width": 1280, "height": 800})),
            ("mobile", p.devices["iPhone 13"]),
        ]:
            ctx = await browser.new_context(**ctx_args)
            page = await ctx.new_page()
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("console", lambda m: errors.append(m.text) if m.type == "error" and "fonts.g" not in m.text and "ERR_" not in m.text and "502" not in m.text else None)

            replies = {"fail": False}
            async def handle(route):
                body = json.loads(route.request.post_data)
                last = body["messages"][-1]["content"]
                if "FAIL" in last:
                    await route.fulfill(status=502, content_type="application/json", body='{"error":"upstream_error"}')
                    return
                await asyncio.sleep(0.8)
                await route.fulfill(status=200, content_type="application/json", body=json.dumps({"reply": "Mathangi knows **Python**, R, C and C++.\n- Python\n- R (RStudio)\nEmail: mathangivijayakumar2007@gmail.com"}))
            await page.route("**/api/chat", handle)

            await page.goto(URL)
            await page.wait_for_selector(".mvc-launcher")
            # launcher visible bottom-right, window hidden
            box = await page.locator(".mvc-launcher").bounding_box()
            vw = page.viewport_size
            assert box["x"] + box["width"] > vw["width"] - 40 and box["y"] + box["height"] > vw["height"] - 40, "launcher bottom-right"
            assert not await page.locator(".mvc-window").is_visible(), "window starts closed"

            # visible on every page + while scrolled
            for pg in ["about", "skills", "contact", "home"]:
                await page.evaluate("(pg)=>{const b=document.querySelector(`[data-page-link='${pg}']`)||[...document.querySelectorAll('nav button')].find(x=>x.textContent.trim().toLowerCase()===pg); if(b) b.click();}", pg)
                await page.mouse.wheel(0, 600)
                assert await page.locator(".mvc-launcher").is_visible(), f"launcher visible on {pg}"
                b2 = await page.locator(".mvc-launcher").bounding_box()
                assert b2["y"] + b2["height"] > vw["height"] - 40, "stays fixed when scrolled"

            # open
            await page.click(".mvc-launcher")
            await page.wait_for_selector(".mvc-window", state="visible")
            await page.wait_for_timeout(400)
            txt = await page.locator(".mvc-messages").inner_text()
            assert "Hi! I'm Mathangi's AI Assistant. Ask me anything about her skills, projects, education or experience." in txt
            assert await page.locator(".mvc-chip").count() == 4
            wb = await page.locator(".mvc-window").bounding_box()
            assert wb["x"] >= 0 and wb["y"] >= 0 and wb["x"] + wb["width"] <= vw["width"] and wb["y"] + wb["height"] <= vw["height"], f"window inside viewport {wb} {vw}"
            await page.screenshot(path=f"{SHOTS}/{label}_open.png")

            # send via chip -> typing indicator -> reply
            await page.click(".mvc-chip >> nth=0")
            await page.wait_for_selector(".mvc-typing")
            await page.screenshot(path=f"{SHOTS}/{label}_typing.png")
            await page.wait_for_selector(".mvc-bot .mvc-bubble strong")
            assert await page.locator(".mvc-typing").count() == 0
            assert await page.locator(".mvc-chip").count() == 0, "chips removed after first question"
            assert await page.locator(".mvc-bubble li").count() == 2
            assert await page.locator(".mvc-bubble a[href^='mailto:']").count() == 1
            await page.screenshot(path=f"{SHOTS}/{label}_reply.png")

            # typed message with Enter, and XSS safety
            await page.fill(".mvc-input", "<img src=x onerror=window.__xss=1> hello")
            await page.keyboard.press("Enter")
            await page.wait_for_selector(".mvc-typing")
            await page.wait_for_selector(".mvc-typing", state="detached")
            assert await page.evaluate("window.__xss") is None, "no XSS"
            assert await page.locator(".mvc-user img").count() == 0

            # error state
            await page.fill(".mvc-input", "FAIL please")
            await page.keyboard.press("Enter")
            await page.wait_for_selector(".mvc-error")
            await page.screenshot(path=f"{SHOTS}/{label}_error.png")
            # input still usable after error
            assert not await page.locator(".mvc-send").is_disabled()

            # clear chat
            await page.click(".mvc-clear")
            await page.wait_for_timeout(300)
            assert await page.locator(".mvc-user").count() == 0
            assert await page.locator(".mvc-chip").count() == 4
            assert await page.locator(".mvc-row").count() == 1

            # minimize via X button, reopen via launcher, close via launcher click, Esc
            await page.click(".mvc-min"); await page.wait_for_timeout(350)
            assert not await page.locator(".mvc-window").is_visible()
            await page.click(".mvc-launcher"); await page.wait_for_selector(".mvc-window", state="visible")
            await page.click(".mvc-launcher"); await page.wait_for_timeout(350)
            assert not await page.locator(".mvc-window").is_visible(), "launcher toggles closed"
            await page.click(".mvc-launcher"); await page.wait_for_selector(".mvc-window", state="visible")
            await page.keyboard.press("Escape"); await page.wait_for_timeout(350)
            assert not await page.locator(".mvc-window").is_visible(), "Esc closes"

            # no horizontal overflow introduced
            ov = await page.evaluate("document.documentElement.scrollWidth > window.innerWidth")
            assert not ov, "no horizontal overflow"
            assert not errors, errors
            results.append(label + ": PASS")
            await ctx.close()
        await browser.close()
        print("\n".join(results))

asyncio.run(run())
