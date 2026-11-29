# TTD Autofill

TTD Autofill is a personal Chrome extension for filling Special Entry Darshan booking forms. Save contact details once per family, add up to six pilgrims, and fill matching fields on the current tab with one click.

## Download and install

1. Open the [TTD-Autofill GitHub repository](https://github.com/yoga-venkata-prasad/TTD-Autofill).
2. Click the green **Code** button and select **Download ZIP**.
3. Extract the ZIP to a folder you plan to keep. On Windows, right-click the ZIP and choose **Extract All**.
4. Open desktop Chrome, type `chrome://extensions` in the address bar, and press **Enter**.
5. Turn on **Developer mode** in the upper-right corner.
6. Click **Load unpacked** and select the extracted folder that contains `manifest.json`.
7. When the **TTD Autofill** card appears, click the puzzle-piece icon in Chrome’s toolbar and pin **TTD Autofill**.

## Set up your family profile

1. Click the **TTD Autofill** toolbar icon.
2. Under **General details**, enter the family’s email, mobile number, city, state, country, and PIN code.
3. Enter the first pilgrim’s full name, age, gender, photo ID type, and photo ID number.
4. Click **Add pilgrim** for each additional person. Check the pilgrims you want to include in this booking.

Changes save automatically in your Chrome profile. Photo ID numbers are visible in the editor and stored locally without encryption.

## Test autofill

Click **Test autofill**, then **Autofill saved pilgrims**. Check that each pilgrim’s name and ID appear together in the correct row. The practice form runs locally and makes no reservation or payment.

## Fill a booking form

1. Open the booking page and navigate to the step where the pilgrim fields are visible.
2. Open **TTD Autofill** from the toolbar and choose **All selected pilgrims**.
3. Click **Fill current form** and review the entries before continuing.

The extension fills visible rows in order. With one selected pilgrim and three available rows, it fills the first row. If the booking page shows one pilgrim at a time, choose **Only pilgrim 1**, **Only pilgrim 2**, or the corresponding person at each step.

## Troubleshooting

- **Chrome reports a missing manifest.** Open the extracted folder and locate `manifest.json`. Use **Load unpacked** to select the folder directly containing that file.
- **A field stays blank.** The booking site may use a label or control the extension cannot recognize. Click **Copy** beside the saved detail and paste it into the corresponding field.
- **A local HTML file will not fill.** Open `chrome://extensions`, click **Details** on the **TTD Autofill** card, and enable **Allow access to file URLs**.

## Update the extension

Extract the latest ZIP into the same folder you originally loaded and replace the old files. Open `chrome://extensions` and click **Reload** on the **TTD Autofill** card. Keep the same folder and Chrome profile to retain your saved family details.