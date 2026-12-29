const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

const authRoute = require("./routes/authRoute");
const userRoute = require("./routes/userRoute");
const destinationRoute = require("./routes/destinationRoute");
const hotelRoute = require("./routes/hotelRoute");
const bookingRoute = require("./routes/bookingRoute");
const customTripRoute = require("./routes/customTripRoute");
const contactRoute = require("./routes/contactRoute");
const adminRoute = require("./routes/adminRoute");
const attractionRoute = require("./routes/attractionRoute");

const Admin = require("./models/Admin");
const Destination = require("./models/Destination");
const Hotel = require("./models/Hotel");
const { hashPassword } = require("./utils");

dotenv.config();

const app = express();

// Enable CORS
app.use(cors());

// Read JSON Data
app.use(express.json({ limit: "10mb" }));

// Serve uploaded destination photos from the backend.
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Health Check
app.get("/", (req, res) => {
    res.json({
        message: "JourneyX Backend is running ✅",
        api: "http://localhost:" + (process.env.PORT || 5000)
    });
});

// Load Routes
app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);
app.use("/api/destinations", destinationRoute);
app.use("/api/hotels", hotelRoute);
app.use("/api/bookings", bookingRoute);
app.use("/api/custom-trips", customTripRoute);
app.use("/api/contact", contactRoute);
app.use("/api/admin", adminRoute);
app.use("/api/attractions", attractionRoute);

// 404
app.use((req, res) => {
    res.status(404).json({ message: "API route not found" });
});

// Start Server
async function startServer() {
    try {
        const mongoURI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/JourneyX";

        await mongoose.connect(mongoURI);
        console.log("MongoDB Connected ✅");

        // Ensure exactly one JourneyX admin account has the configured credentials.
        // This also updates an existing admin document in MongoDB (including an
        // older admin@journeyx.com record) instead of requiring a manual edit.
        const adminEmail = (process.env.ADMIN_EMAIL || "dhvani@gmail.com").toLowerCase().trim();
        const adminPassword = process.env.ADMIN_PASSWORD || "271006";
        const adminHash = hashPassword(adminPassword);

        let adminRecord = await Admin.findOneAndUpdate(
            {},
            {
                $set: {
                    email: adminEmail,
                    passwordHash: adminHash,
                    name: "JourneyX Admin",
                    phone: "",
                    role: "Administrator"
                }
            },
            { new: true, sort: { createdAt: 1 } }
        );

        if (!adminRecord) {
            adminRecord = await Admin.create({
                email: adminEmail,
                passwordHash: adminHash,
                name: "JourneyX Admin",
                phone: "",
                role: "Administrator"
            });
            console.log(`Admin Created: ${adminEmail} ✅`);
        } else {
            console.log(`Admin Credentials Synced to MongoDB: ${adminEmail} ✅`);
        }

        await seedDefaultData();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server Running on Port ${PORT} 🚀`);
            console.log(`API: http://localhost:${PORT}`);
        });
    } catch (error) {
        console.log("Server Error:", error.message);
    }
}

async function seedDefaultData() {
    const destinationCount = await Destination.countDocuments();

    if (destinationCount === 0) {
        await Destination.insertMany([
            { name: "Goa", country: "India", type: "Domestic", price: 25000, rating: 4.8, days: "4 Days", status: "Active", description: "Beautiful beaches and memorable coastal experiences." },
            { name: "Paris", country: "France", type: "International", price: 65000, rating: 4.9, days: "6 Days", status: "Active", description: "Explore iconic landmarks, culture and food." },
            { name: "Bali", country: "Indonesia", type: "International", price: 48000, rating: 4.7, days: "5 Days", status: "Active", description: "Island getaway with beaches, nature and culture." },
            { name: "Kashmir", country: "India", type: "Domestic", price: 30000, rating: 4.9, days: "5 Days", status: "Active", description: "Mountains, valleys and scenic landscapes." },
            { name: "Dubai", country: "UAE", type: "International", price: 55000, rating: 4.8, days: "5 Days", status: "Active", description: "Modern city experiences, shopping and attractions." },
            { name: "Jaipur", country: "India", type: "Domestic", price: 22000, rating: 4.6, days: "3 Days", status: "Active", description: "Heritage, forts, palaces and local culture." }
        ]);
        console.log("Default Destinations Added ✅");
    }

    const defaultHotels = [
        { name: "JourneyX Grand Hotel", destination: "Goa", price: 4500, rating: 4.7, rooms: 35, status: "Active" },
        { name: "Goa Beach Palace", destination: "Goa", price: 5200, rating: 4.8, rooms: 20, status: "Active" },
        { name: "Mountain View Resort", destination: "Kashmir", price: 5200, rating: 4.8, rooms: 22, status: "Active" },
        { name: "Kashmir Valley Inn", destination: "Kashmir", price: 4600, rating: 4.6, rooms: 18, status: "Active" },
        { name: "Royal Heritage Hotel", destination: "Jaipur", price: 3800, rating: 4.6, rooms: 18, status: "Active" },
        { name: "Pink City Palace", destination: "Jaipur", price: 4300, rating: 4.7, rooms: 24, status: "Active" },
        { name: "Alpine Stay Resort", destination: "Manali", price: 4200, rating: 4.7, rooms: 22, status: "Active" },
        { name: "Snow Peak Retreat", destination: "Manali", price: 4900, rating: 4.8, rooms: 16, status: "Active" },
        { name: "Backwater Palace", destination: "Kerala", price: 4800, rating: 4.8, rooms: 25, status: "Active" },
        { name: "Kerala Green Resort", destination: "Kerala", price: 4100, rating: 4.6, rooms: 20, status: "Active" },
        { name: "Eiffel View Hotel", destination: "Paris", price: 9500, rating: 4.8, rooms: 30, status: "Active" },
        { name: "Paris Central Stay", destination: "Paris", price: 11500, rating: 4.7, rooms: 25, status: "Active" },
        { name: "Bali Beach Resort", destination: "Bali", price: 6500, rating: 4.7, rooms: 26, status: "Active" },
        { name: "Bali Sunset Villa", destination: "Bali", price: 7800, rating: 4.9, rooms: 14, status: "Active" },
        { name: "Dubai Marina Hotel", destination: "Dubai", price: 8000, rating: 4.8, rooms: 30, status: "Active" },
        { name: "Dubai Palm Resort", destination: "Dubai", price: 9200, rating: 4.9, rooms: 20, status: "Active" },
        { name: "Tokyo Sakura Hotel", destination: "Tokyo", price: 9000, rating: 4.8, rooms: 28, status: "Active" },
        { name: "Tokyo City Inn", destination: "Tokyo", price: 7600, rating: 4.6, rooms: 32, status: "Active" },
        { name: "Singapore Bay Hotel", destination: "Singapore", price: 8500, rating: 4.8, rooms: 30, status: "Active" },
        { name: "Singapore Garden Stay", destination: "Singapore", price: 7200, rating: 4.7, rooms: 24, status: "Active" },
        {
            name: "Hotel Luzernerhof", destination: "Switzerland", price: 12500, rating: 4.6, rooms: 18, status: "Active",
            image: "https://images.unsplash.com/photo-1760811481950-7850742bed3a?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=1200"
        }
    ];

    for (const hotel of defaultHotels) {
        await Hotel.updateOne(
            { name: hotel.name, destination: hotel.destination },
            { $setOnInsert: hotel },
            { upsert: true }
        );
    }
    console.log("Default Hotel Catalogue Checked ✅");

    const Attraction = require("./models/Attraction");
    const placeImage = (query, lock) => `https://loremflickr.com/900/600/${query}?lock=${lock}`;
    const defaultPlaces = [
        ["Goa", [
            ["Baga Beach", placeImage("goa,baga-beach", 11)], ["Fort Aguada", placeImage("goa,fort-aguada", 12)],
            ["Basilica of Bom Jesus", placeImage("goa,basilica-bom-jesus", 13)], ["Dudhsagar Falls", placeImage("goa,dudhsagar-falls", 14)], ["Palolem Beach", placeImage("goa,palolem-beach", 15)]
        ]],
        ["Kashmir", [
            ["Dal Lake", placeImage("kashmir,dal-lake", 21)], ["Gulmarg", placeImage("kashmir,gulmarg", 22)],
            ["Pahalgam", placeImage("kashmir,pahalgam", 23)], ["Sonamarg", placeImage("kashmir,sonamarg", 24)], ["Shankaracharya Temple", placeImage("kashmir,shankaracharya-temple", 25)]
        ]],
        ["Jaipur", [
            ["Amber Fort", placeImage("jaipur,amber-fort", 31)], ["Hawa Mahal", "https://commons.wikimedia.org/wiki/Special:FilePath/Jaipur-Hawa-Mahal.jpg"],
            ["City Palace", placeImage("jaipur,city-palace", 33)], ["Jantar Mantar", placeImage("jaipur,jantar-mantar", 34)], ["Jal Mahal", placeImage("jaipur,jal-mahal", 35)]
        ]],
        ["Manali", [
            ["Solang Valley", placeImage("manali,solang-valley", 41)], ["Rohtang Pass", placeImage("manali,rohtang-pass", 42)],
            ["Hidimba Devi Temple", placeImage("manali,hidimba-temple", 43)], ["Old Manali", placeImage("manali,old-manali", 44)], ["Vashisht Hot Springs", placeImage("manali,vashisht-hot-springs", 45)]
        ]],
        ["Kerala", [
            ["Munnar", placeImage("kerala,munnar", 51)], ["Alleppey Backwaters", placeImage("kerala,alleppey-backwaters", 52)],
            ["Varkala Beach", placeImage("kerala,varkala-beach", 53)], ["Fort Kochi", placeImage("kerala,fort-kochi", 54)], ["Periyar National Park", placeImage("kerala,periyar-national-park", 55)]
        ]],
        ["Paris", [
            ["Eiffel Tower", placeImage("paris,eiffel-tower", 61)], ["Louvre Museum", placeImage("paris,louvre-museum", 62)],
            ["Notre-Dame Cathedral", placeImage("paris,notre-dame", 63)], ["Arc de Triomphe", placeImage("paris,arc-de-triomphe", 64)], ["Montmartre", placeImage("paris,montmartre", 65)]
        ]],
        ["Bali", [
            ["Uluwatu Temple", placeImage("bali,uluwatu-temple", 71)], ["Tanah Lot", placeImage("bali,tanah-lot", 72)],
            ["Ubud", placeImage("bali,ubud", 73)], ["Tegallalang Rice Terrace", placeImage("bali,tegallalang", 74)], ["Nusa Penida", placeImage("bali,nusa-penida", 75)]
        ]],
        ["Dubai", [
            ["Burj Khalifa", placeImage("dubai,burj-khalifa", 81)], ["Palm Jumeirah", placeImage("dubai,palm-jumeirah", 82)],
            ["Dubai Marina", placeImage("dubai,dubai-marina", 83)], ["Dubai Mall", placeImage("dubai,dubai-mall", 84)], ["Museum of the Future", placeImage("dubai,museum-of-the-future", 85)]
        ]],
        ["Tokyo", [
            ["Shibuya Crossing", placeImage("tokyo,shibuya-crossing", 91)], ["Tokyo Skytree", placeImage("tokyo,tokyo-skytree", 92)],
            ["Senso-ji Temple", placeImage("tokyo,sensoji-temple", 93)], ["Meiji Shrine", placeImage("tokyo,meiji-shrine", 94)], ["Tokyo Disneyland", placeImage("tokyo,tokyo-disneyland", 95)]
        ]],
        ["Singapore", [
            ["Marina Bay Sands", placeImage("singapore,marina-bay-sands", 101)], ["Gardens by the Bay", placeImage("singapore,gardens-by-the-bay", 102)],
            ["Sentosa Island", placeImage("singapore,sentosa-island", 103)], ["Singapore Flyer", placeImage("singapore,singapore-flyer", 104)], ["Merlion Park", placeImage("singapore,merlion-park", 105)]
        ]],
        ["Switzerland", [
            ["Jungfraujoch", "https://images.unsplash.com/photo-1483921020237-2ff51e8e4b22?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=1200"],
            ["Matterhorn", "https://images.unsplash.com/photo-1531743579253-fa8d52993ba5?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=1200"],
            ["Chapel Bridge", "https://images.unsplash.com/photo-1749603949017-527673e13642?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=1200"],
            ["Lauterbrunnen", "https://images.unsplash.com/photo-1754591375077-3d49df683006?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=1200"],
            ["Rhine Falls", "https://images.unsplash.com/photo-1785184790616-f933c7925616?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=1200"]
        ]],
        ["London", [["Big Ben", placeImage("london,big-ben",111)],["Tower Bridge",placeImage("london,tower-bridge",112)],["Buckingham Palace",placeImage("london,buckingham-palace",113)],["London Eye",placeImage("london,london-eye",114)],["British Museum",placeImage("london,british-museum",115)]]],
        ["Mumbai", [["Gateway of India",placeImage("mumbai,gateway-of-india",121)],["Marine Drive",placeImage("mumbai,marine-drive",122)],["Chhatrapati Shivaji Maharaj Terminus",placeImage("mumbai,csmt",123)],["Elephanta Caves",placeImage("mumbai,elephanta-caves",124)],["Siddhivinayak Temple",placeImage("mumbai,siddhivinayak",125)]]],
        ["Pondicherry", [["Promenade Beach",placeImage("pondicherry,promenade-beach",131)],["French Quarter",placeImage("pondicherry,french-quarter",132)],["Auroville",placeImage("pondicherry,auroville",133)],["Sri Aurobindo Ashram",placeImage("pondicherry,ashram",134)],["Paradise Beach",placeImage("pondicherry,paradise-beach",135)]]],
        ["Ooty", [["Ooty Lake",placeImage("ooty,ooty-lake",141)],["Doddabetta Peak",placeImage("ooty,doddabetta",142)],["Botanical Garden",placeImage("ooty,botanical-garden",143)],["Tea Museum",placeImage("ooty,tea-museum",144)],["Rose Garden",placeImage("ooty,rose-garden",145)]]],
        ["Hyderabad", [["Charminar",placeImage("hyderabad,charminar",151)],["Golconda Fort",placeImage("hyderabad,golconda-fort",152)],["Hussain Sagar",placeImage("hyderabad,hussain-sagar",153)],["Salar Jung Museum",placeImage("hyderabad,salar-jung-museum",154)],["Ramoji Film City",placeImage("hyderabad,ramoji-film-city",155)]]],
        ["Cairo", [["Giza Pyramids",placeImage("cairo,giza-pyramids",161)],["Great Sphinx",placeImage("cairo,sphinx",162)],["Egyptian Museum",placeImage("cairo,egyptian-museum",163)],["Khan el-Khalili",placeImage("cairo,khan-el-khalili",164)],["Cairo Citadel",placeImage("cairo,citadel",165)]]],
        ["Istanbul", [["Hagia Sophia",placeImage("istanbul,hagia-sophia",171)],["Blue Mosque",placeImage("istanbul,blue-mosque",172)],["Topkapi Palace",placeImage("istanbul,topkapi-palace",173)],["Grand Bazaar",placeImage("istanbul,grand-bazaar",174)],["Galata Tower",placeImage("istanbul,galata-tower",175)]]],
        ["Shimla", [["The Ridge",placeImage("shimla,the-ridge",181)],["Mall Road",placeImage("shimla,mall-road",182)],["Jakhu Temple",placeImage("shimla,jakhu-temple",183)],["Kufri",placeImage("shimla,kufri",184)],["Christ Church",placeImage("shimla,christ-church",185)]]],
        ["Andaman", [["Radhanagar Beach",placeImage("andaman,radhanagar-beach",191)],["Cellular Jail",placeImage("andaman,cellular-jail",192)],["Ross Island",placeImage("andaman,ross-island",193)],["North Bay Island",placeImage("andaman,north-bay",194)],["Elephant Beach",placeImage("andaman,elephant-beach",195)]]],
        ["Kuala Lumpur", [["Petronas Twin Towers",placeImage("kuala-lumpur,petronas-towers",201)],["Batu Caves",placeImage("kuala-lumpur,batu-caves",202)],["Merdeka Square",placeImage("kuala-lumpur,merdeka-square",203)],["KL Tower",placeImage("kuala-lumpur,kl-tower",204)],["Bukit Bintang",placeImage("kuala-lumpur,bukit-bintang",205)]]],
        ["Varanasi", [["Kashi Vishwanath Temple",placeImage("varanasi,kashi-vishwanath",211)],["Dashashwamedh Ghat",placeImage("varanasi,dashashwamedh-ghat",212)],["Assi Ghat",placeImage("varanasi,assi-ghat",213)],["Sarnath",placeImage("varanasi,sarnath",214)],["Ganga Aarti",placeImage("varanasi,ganga-aarti",215)]]],
        ["Athens", [["Acropolis",placeImage("athens,acropolis",221)],["Parthenon",placeImage("athens,parthenon",222)],["Plaka",placeImage("athens,plaka",223)],["Temple of Olympian Zeus",placeImage("athens,olympian-zeus",224)],["Monastiraki",placeImage("athens,monastiraki",225)]]],
        ["Darjeeling", [["Tiger Hill",placeImage("darjeeling,tiger-hill",231)],["Batasia Loop",placeImage("darjeeling,batasia-loop",232)],["Darjeeling Himalayan Railway",placeImage("darjeeling,toy-train",233)],["Peace Pagoda",placeImage("darjeeling,peace-pagoda",234)],["Tea Gardens",placeImage("darjeeling,tea-garden",235)]]],
        ["Coorg", [["Abbey Falls",placeImage("coorg,abbey-falls",241)],["Raja's Seat",placeImage("coorg,rajas-seat",242)],["Dubare Elephant Camp",placeImage("coorg,dubare-elephant",243)],["Mandalpatti",placeImage("coorg,mandalpatti",244)],["Namdroling Monastery",placeImage("coorg,namdroling",245)]]],
        ["Bangkok", [["Grand Palace",placeImage("bangkok,grand-palace",251)],["Wat Arun",placeImage("bangkok,wat-arun",252)],["Wat Pho",placeImage("bangkok,wat-pho",253)],["Chatuchak Market",placeImage("bangkok,chatuchak",254)],["Chao Phraya River",placeImage("bangkok,chao-phraya",255)]]],
        ["Seoul", [["Gyeongbokgung Palace",placeImage("seoul,gyeongbokgung",261)],["N Seoul Tower",placeImage("seoul,n-seoul-tower",262)],["Bukchon Hanok Village",placeImage("seoul,bukchon",263)],["Myeongdong",placeImage("seoul,myeongdong",264)],["Changdeokgung Palace",placeImage("seoul,changdeokgung",265)]]],
        ["Barcelona", [["Sagrada Familia",placeImage("barcelona,sagrada-familia",271)],["Park Guell",placeImage("barcelona,park-guell",272)],["Gothic Quarter",placeImage("barcelona,gothic-quarter",273)],["Casa Batllo",placeImage("barcelona,casa-batllo",274)],["La Barceloneta",placeImage("barcelona,barceloneta",275)]]],
        ["Rishikesh", [["Laxman Jhula",placeImage("rishikesh,laxman-jhula",281)],["Triveni Ghat",placeImage("rishikesh,triveni-ghat",282)],["Beatles Ashram",placeImage("rishikesh,beatles-ashram",283)],["Neer Garh Waterfall",placeImage("rishikesh,neer-garh",284)],["River Rafting",placeImage("rishikesh,river-rafting",285)]]],
        ["New York", [["Times Square",placeImage("new-york,times-square",291)],["Statue of Liberty",placeImage("new-york,statue-of-liberty",292)],["Central Park",placeImage("new-york,central-park",293)],["Empire State Building",placeImage("new-york,empire-state-building",294)],["Brooklyn Bridge",placeImage("new-york,brooklyn-bridge",295)]]],
        ["Mussoorie", [["Mall Road",placeImage("mussoorie,mall-road",301)],["Kempty Falls",placeImage("mussoorie,kempty-falls",302)],["Gun Hill",placeImage("mussoorie,gun-hill",303)],["Lal Tibba",placeImage("mussoorie,lal-tibba",304)],["Company Garden",placeImage("mussoorie,company-garden",305)]]],
        ["Thailand", [["Grand Palace Bangkok",placeImage("thailand,grand-palace",311)],["Phi Phi Islands",placeImage("thailand,phi-phi-islands",312)],["Railay Beach",placeImage("thailand,railay-beach",313)],["Wat Arun",placeImage("thailand,wat-arun",314)],["Chiang Mai Old City",placeImage("thailand,chiang-mai",315)]]],
    ];

    for (const [destination, places] of defaultPlaces) {
        for (const [name, image] of places) {
            await Attraction.updateOne(
                { name, destination },
                { $setOnInsert: { name, destination, image, status: "Active" } },
                { upsert: true }
            );
        }
    }
    console.log("Destination Places Catalogue Checked ✅");

}

startServer();
