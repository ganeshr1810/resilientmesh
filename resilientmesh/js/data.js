// =============================================================
// 1. COMPLETE GEOGRAPHIC DATABASE OF INDIA (ALL 28 STATES & 8 UTs)
// =============================================================
const INDIA_GEO_DATA = {
  "Andaman and Nicobar Islands": {
    "South Andaman": { cities: ["Port Blair", "Garacharma", "Prothrapur"], lat: 11.6234, lon: 92.7265 },
    "North and Middle Andaman": { cities: ["Mayabunder", "Diglipur", "Rangat"], lat: 12.9234, lon: 92.9265 },
    "Nicobar": { cities: ["Car Nicobar", "Nancowry", "Campbell Bay"], lat: 9.1558, lon: 92.8185 }
  },
  "Andhra Pradesh": {
    "Visakhapatnam": { cities: ["Visakhapatnam City", "Gajuwaka", "Anakapalle"], lat: 17.6868, lon: 83.2185 },
    "NTR (Vijayawada)": { cities: ["Vijayawada", "Ibrahimpatnam", "Nandigama"], lat: 16.5062, lon: 80.6480 },
    "Guntur": { cities: ["Guntur City", "Tenali", "Mangalagiri"], lat: 16.3067, lon: 80.4365 },
    "Tirupati": { cities: ["Tirupati Urban", "Srikalahasti", "Chandragiri"], lat: 13.6288, lon: 79.4192 },
    "Kurnool": { cities: ["Kurnool City", "Adoni", "Yemmiganur"], lat: 15.8281, lon: 78.0373 }
  },
  "Arunachal Pradesh": {
    "Papum Pare": { cities: ["Itanagar", "Naharlagun", "Doimukh"], lat: 27.0844, lon: 93.6053 },
    "Tawang": { cities: ["Tawang Town", "Lumla", "Jang"], lat: 27.5861, lon: 91.8594 },
    "East Siang": { cities: ["Pasighat", "Ruksin", "Mebo"], lat: 28.0667, lon: 95.3333 }
  },
  "Assam": {
    "Kamrup Metropolitan": { cities: ["Guwahati", "Dispur", "North Guwahati"], lat: 26.1445, lon: 91.7362 },
    "Cachar": { cities: ["Silchar", "Sonai", "Lakhipur"], lat: 24.8333, lon: 92.7789 },
    "Dibrugarh": { cities: ["Dibrugarh Town", "Chabua", "Naharkatia"], lat: 27.4728, lon: 94.9120 },
    "Jorhat": { cities: ["Jorhat City", "Titabar", "Mariani"], lat: 26.7509, lon: 94.2037 }
  },
  "Bihar": {
    "Patna": { cities: ["Patna Central", "Danapur", "Phulwari Sharif", "Patna City"], lat: 25.5941, lon: 85.1376 },
    "Gaya": { cities: ["Gaya City", "Bodh Gaya", "Tekari"], lat: 24.7914, lon: 85.0002 },
    "Muzaffarpur": { cities: ["Muzaffarpur Town", "Kanti", "Motipur"], lat: 26.1209, lon: 85.3647 },
    "Bhagalpur": { cities: ["Bhagalpur City", "Naugachhia", "Kahalgaon"], lat: 25.2425, lon: 86.9842 }
  },
  "Chandigarh": {
    "Chandigarh": { cities: ["Sector 17 City Center", "Sector 35", "Manimajra"], lat: 30.7333, lon: 76.7794 }
  },
  "Chhattisgarh": {
    "Raipur": { cities: ["Raipur City", "Atal Nagar (Nava Raipur)", "Birgaon"], lat: 21.2514, lon: 81.6296 },
    "Durg": { cities: ["Bhilai", "Durg City", "Kumhari"], lat: 21.1904, lon: 81.2849 },
    "Bilaspur": { cities: ["Bilaspur City", "Bodri", "Ratanpur"], lat: 22.0797, lon: 82.1409 }
  },
  "Dadra and Nagar Haveli and Daman and Diu": {
    "Daman": { cities: ["Moti Daman", "Nani Daman"], lat: 20.3974, lon: 72.8328 },
    "Diu": { cities: ["Diu Town", "Ghoghla"], lat: 20.7144, lon: 70.9874 },
    "Dadra and Nagar Haveli": { cities: ["Silvassa", "Amli"], lat: 20.2763, lon: 73.0083 }
  },
  "Delhi": {
    "New Delhi": { cities: ["Connaught Place", "Chanakyapuri", "Lodhi Colony"], lat: 28.6139, lon: 77.2090 },
    "Central Delhi": { cities: ["Karol Bagh", "Daryaganj", "Paharganj"], lat: 28.6453, lon: 77.2128 },
    "South Delhi": { cities: ["Hauz Khas", "Saket", "Greater Kailash"], lat: 28.5400, lon: 77.2100 },
    "North Delhi": { cities: ["Civil Lines", "Model Town", "Kashmere Gate"], lat: 28.6800, lon: 77.2200 },
    "East Delhi": { cities: ["Mayur Vihar", "Preet Vihar", "Laxmi Nagar"], lat: 28.6300, lon: 77.3000 }
  },
  "Goa": {
    "North Goa": { cities: ["Panaji", "Mapusa", "Ponda"], lat: 15.4909, lon: 73.8278 },
    "South Goa": { cities: ["Margao", "Vasco da Gama", "Curchorem"], lat: 15.2993, lon: 73.9870 }
  },
  "Gujarat": {
    "Ahmedabad": { cities: ["Navrangpura", "Maninagar", "Vastrapur", "Satellite"], lat: 23.0225, lon: 72.5714 },
    "Surat": { cities: ["Surat Central", "Adajan", "Varachha", "Rander"], lat: 21.1702, lon: 72.8311 },
    "Vadodara": { cities: ["Alkapuri", "Fatehgunj", "Sayajigunj"], lat: 22.3072, lon: 73.1812 },
    "Rajkot": { cities: ["Rajkot City", "Kalawad Road", "Aji Industrial"], lat: 22.3039, lon: 70.8022 }
  },
  "Haryana": {
    "Gurugram": { cities: ["Cyber City", "DLF Phase 1-5", "Sohna Road"], lat: 28.4595, lon: 77.0266 },
    "Faridabad": { cities: ["Faridabad NIT", "Ballabhgarh", "Sector 15"], lat: 28.4089, lon: 77.3178 },
    "Panchkula": { cities: ["Sector 5", "Pinjore", "Kalka"], lat: 30.6942, lon: 76.8606 },
    "Ambala": { cities: ["Ambala Cantt", "Ambala City"], lat: 30.3782, lon: 76.7767 }
  },
  "Himachal Pradesh": {
    "Shimla": { cities: ["The Ridge / Mall", "Chhota Shimla", "Sanjauli"], lat: 31.1048, lon: 77.1734 },
    "Kangra": { cities: ["Dharamshala", "McLeod Ganj", "Kangra Town"], lat: 32.2190, lon: 76.3234 },
    "Kullu": { cities: ["Manali", "Kullu Town", "Bhuntar"], lat: 31.9579, lon: 77.1095 }
  },
  "Jammu and Kashmir": {
    "Srinagar": { cities: ["Lal Chowk", "Rajbagh", "Hazratbal"], lat: 34.0837, lon: 74.7973 },
    "Jammu": { cities: ["Jammu City", "Gandhi Nagar", "Bahu Fort Area"], lat: 32.7266, lon: 74.8570 },
    "Anantnag": { cities: ["Anantnag Town", "Bijbehara", "Pahalgam"], lat: 33.7311, lon: 75.1487 }
  },
  "Jharkhand": {
    "Ranchi": { cities: ["Ranchi Main Road", "Doranda", "Morabadi"], lat: 23.3441, lon: 85.3096 },
    "East Singhbhum": { cities: ["Jamshedpur (Tatanagar)", "Bistupur", "Sakchi"], lat: 22.8046, lon: 86.2029 },
    "Dhanbad": { cities: ["Dhanbad City", "Jharia", "Katras"], lat: 23.7957, lon: 86.4304 }
  },
  "Karnataka": {
    "Bengaluru Urban": { cities: ["Sampangi Rama Nagar", "Koramangala", "Indiranagar", "Jayanagar", "Whitefield"], lat: 12.9716, lon: 77.5946 },
    "Mysuru": { cities: ["Mysuru City", "Gokulam", "Vijayanagar", "Chamrajpura"], lat: 12.2958, lon: 76.6394 },
    "Dakshina Kannada": { cities: ["Mangaluru Central", "Surathkal", "Ullal"], lat: 12.9141, lon: 74.8560 },
    "Dharwad": { cities: ["Hubballi", "Dharwad Town", "Navanagar"], lat: 15.3647, lon: 75.1240 },
    "Belagavi": { cities: ["Belagavi City", "Camp Area", "Tilakwadi"], lat: 15.8497, lon: 74.4977 },
    "Bagalkote": { cities: ["Bagalkote Town", "Badami", "Jamkhandi", "Mudhol", "Ilkal"], lat: 16.1691, lon: 75.6615 },
    "Ballari": { cities: ["Ballari City", "Sandur", "Siruguppa", "Kurugodu"], lat: 15.1394, lon: 76.9214 },
    "Bengaluru Rural": { cities: ["Doddaballapura", "Devanahalli", "Hoskote", "Nelamangala"], lat: 13.2846, lon: 77.6078 },
    "Bidar": { cities: ["Bidar City", "Basavakalyan", "Bhalki", "Humnabad"], lat: 17.9104, lon: 77.5199 },
    "Chamarajanagar": { cities: ["Chamarajanagar Town", "Kollegal", "Gundlupet", "Yelandur"], lat: 11.9261, lon: 76.9437 },
    "Chikkaballapur": { cities: ["Chikkaballapur Town", "Chintamani", "Sidlaghatta", "Gauribidanur"], lat: 13.4355, lon: 77.7315 },
    "Chikkamagaluru": { cities: ["Chikkamagaluru Town", "Kadur", "Tarikere", "Mudigere"], lat: 13.3161, lon: 75.7720 },
    "Chitradurga": { cities: ["Chitradurga Town", "Hiriyur", "Challakere", "Hosadurga"], lat: 14.2251, lon: 76.3980 },
    "Davanagere": { cities: ["Davanagere City", "Harihar", "Channagiri", "Honnali"], lat: 14.4644, lon: 75.9218 },
    "Gadag": { cities: ["Gadag-Betageri", "Ron", "Nargund", "Mundargi"], lat: 15.4166, lon: 75.6297 },
    "Hassan": { cities: ["Hassan City", "Arsikere", "Sakleshpur", "Channarayapatna"], lat: 13.0033, lon: 76.1004 },
    "Haveri": { cities: ["Haveri Town", "Ranebennur", "Shiggaon", "Savanur"], lat: 14.7951, lon: 75.4047 },
    "Kalaburagi": { cities: ["Kalaburagi City", "Sedam", "Chittapur", "Afzalpur"], lat: 17.3297, lon: 76.8343 },
    "Kodagu": { cities: ["Madikeri", "Virajpet", "Somwarpet"], lat: 12.4244, lon: 75.7382 },
    "Kolar": { cities: ["Kolar City", "Malur", "Bangarapet", "Mulbagal"], lat: 13.1360, lon: 78.1294 },
    "Koppal": { cities: ["Koppal Town", "Gangavathi", "Kushtagi", "Yelburga"], lat: 15.3459, lon: 76.1548 },
    "Mandya": { cities: ["Mandya City", "Maddur", "Srirangapatna", "Malavalli"], lat: 12.5218, lon: 76.8951 },
    "Raichur": { cities: ["Raichur City", "Sindhanur", "Manvi", "Lingsugur"], lat: 16.2076, lon: 77.3463 },
    "Ramanagara": { cities: ["Ramanagara Town", "Channapatna", "Kanakapura", "Magadi"], lat: 12.7157, lon: 77.2810 },
    "Shivamogga": { cities: ["Shivamogga City", "Bhadravati", "Sagara", "Thirthahalli"], lat: 13.9299, lon: 75.5681 },
    "Tumakuru": { cities: ["Tumakuru City", "Tiptur", "Sira", "Madhugiri"], lat: 13.3392, lon: 77.1140 },
    "Udupi": { cities: ["Udupi Town", "Kundapura", "Karkala", "Manipal"], lat: 13.3409, lon: 74.7421 },
    "Uttara Kannada": { cities: ["Karwar", "Sirsi", "Kumta", "Dandeli"], lat: 14.7937, lon: 74.6869 },
    "Vijayanagara": { cities: ["Hosapete", "Hagaribommanahalli", "Kudligi", "Hampi"], lat: 15.2689, lon: 76.3909 },
    "Vijayapura": { cities: ["Vijayapura City", "Indi", "Sindagi", "Basavana Bagewadi"], lat: 16.8302, lon: 75.7100 },
    "Yadgir": { cities: ["Yadgir Town", "Shahapur", "Shorapur", "Gurmitkal"], lat: 16.7700, lon: 77.1380 }
  },
  "Kerala": {
    "Thiruvananthapuram": { cities: ["Palayam", "Pattom", "Kowdiar", "Kazhakkoottam"], lat: 8.5241, lon: 76.9366 },
    "Ernakulam": { cities: ["Kochi / MG Road", "Kakkanad", "Edappally", "Fort Kochi"], lat: 9.9816, lon: 76.2999 },
    "Kozhikode": { cities: ["Kozhikode Beach Area", "Mavoor Road", "Nadakkavu"], lat: 11.2588, lon: 75.7804 },
    "Thrissur": { cities: ["Round South", "Ayyanthole", "Ollur"], lat: 10.5276, lon: 76.2144 }
  },
  "Ladakh": {
    "Leh": { cities: ["Leh Main Bazaar", "Choglamsar", "Shey"], lat: 34.1526, lon: 77.5771 },
    "Kargil": { cities: ["Kargil Town", "Drass", "Sankoo"], lat: 34.5539, lon: 76.1349 }
  },
  "Lakshadweep": {
    "Lakshadweep": { cities: ["Kavaratti", "Agatti", "Andrott"], lat: 10.5667, lon: 72.6417 }
  },
  "Madhya Pradesh": {
    "Bhopal": { cities: ["MP Nagar", "Arera Colony", "New Market"], lat: 23.2599, lon: 77.4126 },
    "Indore": { cities: ["Vijay Nagar", "Palasia", "Rajwada Area"], lat: 22.7196, lon: 75.8577 },
    "Gwalior": { cities: ["Lashkar", "Morar", "City Center"], lat: 26.2183, lon: 78.1828 },
    "Jabalpur": { cities: ["Civil Lines", "Wright Town", "Gorakhpur"], lat: 23.1815, lon: 79.9864 }
  },
  "Maharashtra": {
    "Mumbai City": { cities: ["Colaba", "Fort", "Dadar", "Worli"], lat: 18.9220, lon: 72.8347 },
    "Mumbai Suburban": { cities: ["Andheri", "Bandra", "Borivali", "Ghatkopar"], lat: 19.1136, lon: 72.8697 },
    "Pune": { cities: ["Shivajinagar", "Kothrud", "Viman Nagar", "Hinjawadi"], lat: 18.5204, lon: 73.8567 },
    "Nagpur": { cities: ["Sitabuldi", "Dharampeth", "Sadar"], lat: 21.1458, lon: 79.0882 },
    "Thane": { cities: ["Thane West", "Kalyan", "Dombivli", "Navi Mumbai (Vashi)"], lat: 19.2183, lon: 72.9781 }
  },
  "Manipur": {
    "Imphal West": { cities: ["Imphal City", "Lamphelpat", "Uripok"], lat: 24.8170, lon: 93.9368 },
    "Imphal East": { cities: ["Porompat", "Khurai", "Sawombung"], lat: 24.8100, lon: 93.9600 },
    "Churachandpur": { cities: ["Churachandpur Town", "Tuibong"], lat: 24.3333, lon: 93.6667 }
  },
  "Meghalaya": {
    "East Khasi Hills": { cities: ["Shillong / Police Bazar", "Laitumkhrah", "Mawlai"], lat: 25.5788, lon: 91.8933 },
    "West Garo Hills": { cities: ["Tura", "Phulbari"], lat: 25.5138, lon: 90.2202 }
  },
  "Mizoram": {
    "Aizawl": { cities: ["Aizawl City", "Durtlang", "Bawngkawn"], lat: 23.7271, lon: 92.7176 },
    "Lunglei": { cities: ["Lunglei Town", "Hnahthial"], lat: 22.8879, lon: 92.7410 }
  },
  "Nagaland": {
    "Kohima": { cities: ["Kohima Town", "Razhu Point", "High School Colony"], lat: 25.6751, lon: 94.1086 },
    "Dimapur": { cities: ["Dimapur City", "Chumukedima"], lat: 25.9090, lon: 93.7266 }
  },
  "Odisha": {
    "Khordha": { cities: ["Bhubaneswar Central", "Nayapalli", "Saheed Nagar"], lat: 20.2961, lon: 85.8245 },
    "Cuttack": { cities: ["Cuttack City", "Badambadi", "Choudwar"], lat: 20.4625, lon: 85.8828 },
    "Puri": { cities: ["Puri Town", "Grand Road Area", "Konark"], lat: 19.8135, lon: 85.8312 },
    "Sundargarh": { cities: ["Rourkela Steel City", "Civil Township", "Panposh"], lat: 22.2604, lon: 84.8536 }
  },
  "Puducherry": {
    "Puducherry": { cities: ["White Town", "Muthialpet", "Oulgaret"], lat: 11.9416, lon: 79.8083 },
    "Karaikal": { cities: ["Karaikal Town", "Kottucherry"], lat: 10.9254, lon: 79.8380 }
  },
  "Punjab": {
    "Ludhiana": { cities: ["Model Town", "Civil Lines", "Sarabha Nagar"], lat: 30.9010, lon: 75.8573 },
    "Amritsar": { cities: ["Golden Temple Area", "Ranjit Avenue", "Lawrence Road"], lat: 31.6340, lon: 74.8723 },
    "Jalandhar": { cities: ["Model Town", "BMC Chowk", "Rama Mandi"], lat: 31.3260, lon: 75.5762 },
    "SAS Nagar (Mohali)": { cities: ["Phase 7", "Phase 3B2", "Sector 70"], lat: 30.7046, lon: 76.7179 }
  },
  "Rajasthan": {
    "Jaipur": { cities: ["Pink City (Old)", "Malviya Nagar", "Vaishali Nagar", "Mansarovar"], lat: 26.9124, lon: 75.7873 },
    "Jodhpur": { cities: ["Ratanada", "Shastri Nagar", "Sardarpura"], lat: 26.2389, lon: 73.0243 },
    "Udaipur": { cities: ["Fateh Sagar Area", "Hiran Magri", "Panchwati"], lat: 24.5854, lon: 73.7125 },
    "Kota": { cities: ["Vigyan Nagar", "Talwandi", "Gumanpura"], lat: 25.2138, lon: 75.8648 }
  },
  "Sikkim": {
    "East Sikkim": { cities: ["Gangtok / MG Marg", "Tadong", "Deorali"], lat: 27.3389, lon: 88.6065 },
    "South Sikkim": { cities: ["Namchi", "Ravangla"], lat: 27.1667, lon: 88.3667 }
  },
  "Tamil Nadu": {
    "Chennai": { cities: ["T. Nagar", "Anna Nagar", "Adyar", "Mylapore", "Velachery"], lat: 13.0827, lon: 80.2707 },
    "Coimbatore": { cities: ["RS Puram", "Gandhipuram", "Peelamedu"], lat: 11.0168, lon: 76.9558 },
    "Madurai": { cities: ["Simmakkal", "Anna Nagar", "KK Nagar"], lat: 9.9252, lon: 78.1198 },
    "Tiruchirappalli": { cities: ["Thillai Nagar", "Cantonment", "Srirangam"], lat: 10.7905, lon: 78.7047 }
  },
  "Telangana": {
    "Hyderabad": { cities: ["Banjara Hills", "Secunderabad", "HITEC City", "Gachibowli", "Abids"], lat: 17.3850, lon: 78.4867 },
    "Warangal": { cities: ["Hanamkonda", "Kazipet", "Warangal City"], lat: 17.9689, lon: 79.5941 },
    "Nizamabad": { cities: ["Nizamabad City", "Bodhan"], lat: 18.6725, lon: 78.0941 }
  },
  "Tripura": {
    "West Tripura": { cities: ["Agartala / City Center", "Banamalipur", "Kunjaban"], lat: 23.8315, lon: 91.2868 },
    "Gomati": { cities: ["Udaipur Town", "Amarpur"], lat: 23.5333, lon: 91.4833 }
  },
  "Uttar Pradesh": {
    "Lucknow": { cities: ["Hazratganj", "Gomti Nagar", "Alambagh", "Indira Nagar"], lat: 26.8467, lon: 80.9462 },
    "Kanpur Nagar": { cities: ["Civil Lines", "Swaroop Nagar", "Kidwai Nagar"], lat: 26.4499, lon: 80.3319 },
    "Varanasi": { cities: ["Godowlia", "Sigra", "BHU / Lanka Area"], lat: 25.3176, lon: 82.9739 },
    "Gautam Buddha Nagar (Noida)": { cities: ["Sector 18", "Sector 62", "Greater Noida Pari Chowk"], lat: 28.5355, lon: 77.3910 },
    "Agra": { cities: ["Sanjay Place", "Tajganj", "Kamla Nagar"], lat: 27.1767, lon: 78.0081 }
  },
  "Uttarakhand": {
    "Dehradun": { cities: ["Rajpur Road", "Clock Tower / Paltan", "Vasant Vihar"], lat: 30.3165, lon: 78.0322 },
    "Haridwar": { cities: ["Haridwar City", "Bhopatwala", "Jwalapur"], lat: 29.9457, lon: 78.1642 },
    "Nainital": { cities: ["Mall Road", "Tallital", "Haldwani"], lat: 29.3919, lon: 79.4542 }
  },
  "West Bengal": {
    "Kolkata": { cities: ["Park Street / Esplanade", "Salt Lake (Bidhannagar)", "New Town", "Ballygunge"], lat: 22.5726, lon: 88.3639 },
    "Howrah": { cities: ["Howrah Station Area", "Shibpur", "Liluah"], lat: 22.5958, lon: 88.2636 },
    "Darjeeling": { cities: ["Mall Road", "Kurseong", "Siliguri Junction"], lat: 27.0410, lon: 88.2663 },
    "Paschim Bardhaman": { cities: ["Asansol", "Durgapur City Center"], lat: 23.6889, lon: 86.9661 }
  }
};
