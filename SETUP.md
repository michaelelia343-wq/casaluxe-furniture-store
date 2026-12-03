# CasaLuxe website — setup guide

This folder contains the complete front-end website, a Firebase-powered product catalogue, WhatsApp enquiry buttons, and a private administrator dashboard.

## 1. Files included

- `homepage.html` — the CasaLuxe home page.
- `script1.html` — tables.
- `script2.html` — shelves and wardrobes.
- `script3.html` — kitchen cabinets.
- `script4.html` — beds and sofa sets.
- `script5.html` — showcases and drawer units.
- `admin.html` — private administrator sign-in and product manager.
- `styl.css` — responsive website styling.
- `catalog.js` — loads products and creates the WhatsApp enquiry links.
- `admin.js` — administrator sign-in, image upload, and product management.
- `firebase.js` — Firebase project connection. You must fill in your own web app configuration.
- `firestore.rules` and `storage.rules` — security rules for the database and product photos.

`index.html` redirects to `homepage.html` so the site also has a standard home-page entry point.

## 2. Create and connect Firebase

1. Open the [Firebase Console](https://console.firebase.google.com/) and create a Firebase project for CasaLuxe.
2. In Project Overview, add a **Web app**. Firebase will show a configuration object containing `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, and `appId`.
3. Open `firebase.js` and replace every `PASTE_...` placeholder with the matching value from your Firebase web app configuration. Keep the quotation marks and commas.
4. In Firebase Console, open **Authentication → Sign-in method** and enable **Email/Password**.
5. In **Authentication → Users**, use **Add user** to create the owner's administrator email and password. Do not create a public sign-up page. Save the user's **UID**; it is shown in the Users table when you open the user.
6. Open **Firestore Database** and create a database. Go to its **Rules** tab, replace the rules there with the contents of `firestore.rules`, and publish them.
7. In Firestore **Data**, create a collection named `admins`. Create a document whose document ID is exactly the administrator's Firebase Authentication **UID**. Add these fields:
   - `role` — string — `admin`
   - `active` — boolean — `true`

   The document ID must match the UID exactly. The owner cannot grant themselves administrator access from the website; this is deliberately managed in Firebase Console.
8. **Billing note before enabling Storage:** as of February 3, 2026, Cloud Storage for Firebase requires the pay-as-you-go **Blaze** plan and a linked Cloud Billing account, even though some usage may fall within no-cost allowances. The Google Cloud Storage Always Free locations listed by Firebase are `US-CENTRAL1`, `US-EAST1`, and `US-WEST1`; other bucket locations follow normal Google Cloud Storage pricing. Set a budget alert and check the current pricing before enabling it. See the [official Firebase Storage billing FAQ](https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024).
9. If you choose to use Firebase Storage, open **Storage**, create the default bucket, and open its **Rules** tab. Replace the rules with the contents of `storage.rules`. Before publishing, replace `REPLACE_WITH_ADMIN_UID` in both places with the same administrator UID from step 5.
10. Save/publish the Storage rules.

The Firebase web configuration is used by the browser, so it is not a password. The actual protection comes from the Authentication checks and the database/storage rules. Never place a Firebase service-account private key in these files. If you do not want to attach a billing account, do not enable Firebase Storage yet; the photo-upload part will need a different image-storage service, while Firebase Authentication and Firestore can still hold the login and product data.

## 3. Run the website on your computer

Do not open the HTML files by double-clicking them with a `file://` address. Browser module imports and Firebase work best when served over HTTP or HTTPS.

In Visual Studio Code:

1. Open the `casaluxe-website` folder.
2. Install the **Live Server** extension if it is not already installed.
3. Right-click `homepage.html` and choose **Open with Live Server**.
4. Open `admin.html` from the same local server to sign in and manage the products.

For the live public site, deploy this folder to Firebase Hosting or another static web host that serves HTTPS. Firebase Hosting is available from the Firebase Console/CLI.

## 4. Add and manage products from a phone

1. Open your live website and go to `admin.html`.
2. Sign in with the administrator email and password created in Firebase.
3. Enter a product name, category, price, currency, description, and photo.
4. On a phone, tap the photo input to choose an image from the gallery or camera (depending on the browser/device).
5. Tap **Save product**. The photo is uploaded to Firebase Storage and the product details are saved in Firestore.
6. To change a product, tap **Edit**, make your changes, then tap **Update product**. To remove a product, tap **Delete**.

A product added in the admin dashboard appears in its matching public category page. You do not have to edit the HTML every time you add furniture.

## 5. WhatsApp enquiries

The telephone and WhatsApp numbers are set in `site-config.js`:

```js
export const PHONE_NUMBER = "+255767878160";
export const WHATSAPP_NUMBER = PHONE_NUMBER.replace(/\D/g, "");
```

Change `PHONE_NUMBER` there if the business uses a different number. The website updates its phone and WhatsApp links from this setting. Use the international format with country code.

When a customer taps **Enquire on WhatsApp**, WhatsApp opens with a prepared message containing the product name, category, price, product code, and photo link. The customer still has to press **Send** in WhatsApp; websites cannot silently send a WhatsApp message on the customer's behalf. The photo link identifies the actual image, but it is not automatically attached as a WhatsApp image.

## 6. Important security notes

- Keep the Firestore and Storage rules from this folder published. Do not use open test rules such as `allow read, write: if true` on a live business site.
- Keep the administrator UID in the Storage rules correct. If the owner account changes, update the UID in Storage rules and the matching `admins` document in Firestore.
- The `admins` collection is not writable from the website. Add or remove administrators in Firebase Console.
- Anyone can read the public product catalogue and public product images. Only the approved administrator UID can change product records or upload/delete product images.
- This is a catalogue and WhatsApp enquiry website. It does not take card payments or process online orders.

## Firebase references

- [Add Firebase to a web app](https://firebase.google.com/docs/web/setup)
- [Password-based Authentication](https://firebase.google.com/docs/auth/web/password-auth)
- [Read Firestore data](https://firebase.google.com/docs/firestore/query-data/get-data)
- [Upload files to Cloud Storage](https://firebase.google.com/docs/storage/web/upload-files)
- [Firestore security rules and authentication](https://firebase.google.com/docs/rules/rules-and-auth)
