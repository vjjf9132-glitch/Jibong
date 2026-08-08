const express = require('express');
const cors = require('cors');
const app = express();

app.use(express.json());
app.use(cors());

// ডেমো ডাটাবেস
let licenses = {
  "JIBON-1H-TEST": { duration: "1h", status: "unused", expires: null },
  "JIBON-7D-DEMO": { duration: "7d", status: "unused", expires: null }
};

// ১. লাইসেন্স ভ্যালিডেশন রুট
app.post('/api/verify-license', (req, res) => {
  const { key } = req.body;
  const lic = licenses[key];

  if (!lic) {
    return res.json({ success: false, message: "ভুল লাইসেন্স কি! সঠিক কি দিন।" });
  }

  const now = new Date();

  if (lic.status === "unused") {
    lic.status = "active";
    lic.activated_at = now;
    
    let expireTime = new Date(now);
    if (lic.duration === "1h") expireTime.setHours(expireTime.getHours() + 1);
    if (lic.duration === "7d") expireTime.setDate(expireTime.getDate() + 7);
    if (lic.duration === "30d") expireTime.setDate(expireTime.getDate() + 30);
    
    lic.expires = expireTime;
  }

  if (new Date() > new Date(lic.expires)) {
    return res.json({ success: false, message: "লাইসেন্সের মেয়াদ শেষ হয়ে গেছে!" });
  }

  res.json({ success: true, message: "লাইসেন্স সক্রিয় আছে", expires: lic.expires });
});

// ২. নতুন লাইসেন্স কি জেনারেট করার রুট
app.post('/api/generate-license', (req, res) => {
  const { key, duration } = req.body; // যেমন: {"key": "MY-NEW-KEY", "duration": "7d"}
  
  if (!key || !duration) {
    return res.json({ success: false, message: "কি (key) এবং মেয়াদ (duration) প্রদান করুন।" });
  }

  if (licenses[key]) {
    return res.json({ success: false, message: "এই লাইসেন্স কি ইতিমধ্যে বিদ্যমান!" });
  }

  // নতুন কি যুক্ত করা
  licenses[key] = { duration: duration, status: "unused", expires: null };
  
  res.json({ success: true, message: `সফলভাবে লাইসেন্স কি তৈরি হয়েছে: ${key}` });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`License server running on port ${PORT}`));
