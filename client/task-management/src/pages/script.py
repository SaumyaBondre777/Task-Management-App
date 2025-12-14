import pyautogui as pg
import time
print("5 seconds to start")
time.sleep(5)
for i in range(200):
    pg.typewrite("Ha")
    pg.press("enter")
    time.sleep(0.05)

