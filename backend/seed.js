require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");
const User = require("./models/User");
const Facility = require("./models/Facility");
const Pitch = require("./models/Pitch");
const Booking = require("./models/Booking");
const MatchRequest = require("./models/MatchRequest");

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany({});
    await Facility.deleteMany({});
    await Pitch.deleteMany({});
    await Booking.deleteMany({});
    await MatchRequest.deleteMany({});

    console.log("Cleared existing data");

    // Create Users
    const users = await User.create([
      {
        full_name: "Admin System",
        email: "admin@sportbooker.vn",
        phone: "0901000000",
        password: "123456",
        role: "ADMIN",
      },
      {
        full_name: "Nguyễn Văn Sân",
        email: "owner1@sportbooker.vn",
        phone: "0901111111",
        password: "123456",
        role: "OWNER",
      },
      {
        full_name: "Trần Thị Chủ",
        email: "owner2@sportbooker.vn",
        phone: "0902222222",
        password: "123456",
        role: "OWNER",
      },
      {
        full_name: "Lê Minh Đá",
        email: "player1@sportbooker.vn",
        phone: "0903333333",
        password: "123456",
        role: "PLAYER",
      },
      {
        full_name: "Phạm Hùng Cầu",
        email: "player2@sportbooker.vn",
        phone: "0904444444",
        password: "123456",
        role: "PLAYER",
      },
      {
        full_name: "Hoàng Văn Kéo",
        email: "player3@sportbooker.vn",
        phone: "0905555555",
        password: "123456",
        role: "PLAYER",
      },
      {
        full_name: "Vũ Thị Lông",
        email: "player4@sportbooker.vn",
        phone: "0906666666",
        password: "123456",
        role: "PLAYER",
      },
    ]);
    console.log("Created users");

    const owner1 = users[1];
    const owner2 = users[2];

    // Create Facilities
    const facilities = await Facility.create([
      {
        owner_id: owner1._id,
        name: "Sân Bóng Đá Thành Công",
        address: "123 Đường Nguyễn Trãi, Quận Thanh Xuân, Hà Nội",
        description:
          "Sân bóng đá chất lượng cao, cỏ nhân tạo, đèn chiếu sáng LED hiện đại. Có dịch vụ nước uống và phòng thay đồ.",
        sport_type: "FOOTBALL",
        images: [
          "https://images.unsplash.com/photo-1556056504-5c7696c4c28d?w=800",
          "https://images.unsplash.com/photo-1551958219-acbc608c6377?w=800",
        ],
        rating: 4.5,
        total_reviews: 28,
        phone: "0901111111",
        open_time: "06:00",
        close_time: "23:00",
      },
      {
        owner_id: owner1._id,
        name: "Sân Bóng Đá Phú Đô",
        address: "45 Phú Đô, Nam Từ Liêm, Hà Nội",
        description:
          "Sân 5 người và 7 người, mặt sân mới, vị trí thuận tiện gần khu dân cư.",
        sport_type: "FOOTBALL",
        images: [
          "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800",
        ],
        rating: 4.2,
        total_reviews: 15,
        phone: "0901111111",
        open_time: "06:00",
        close_time: "22:00",
      },
      {
        owner_id: owner2._id,
        name: "CLB Cầu Lông Ngôi Sao",
        address: "78 Lê Văn Lương, Cầu Giấy, Hà Nội",
        description:
          "Sân cầu lông tiêu chuẩn quốc tế, sàn gỗ chống trượt, hệ thống thông gió tốt.",
        sport_type: "BADMINTON",
        images: [
          "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800",
        ],
        rating: 4.7,
        total_reviews: 42,
        phone: "0902222222",
        open_time: "06:00",
        close_time: "22:00",
      },
      {
        owner_id: owner2._id,
        name: "Sân Cầu Lông Lý Hoàng",
        address: "200 Hoàng Quốc Việt, Cầu Giấy, Hà Nội",
        description:
          "Sân cầu lông rộng rãi, giá mềm, có bán vợt và cầu tại chỗ.",
        sport_type: "BADMINTON",
        images: [
          "https://images.unsplash.com/photo-1613918431703-aa50889e3be5?w=800",
        ],
        rating: 4.0,
        total_reviews: 10,
        phone: "0902222222",
        open_time: "07:00",
        close_time: "22:00",
      },
      {
        owner_id: owner1._id,
        name: "Sân Bóng Đá Mỹ Đình",
        address: "500 Đường Mỹ Đình, Nam Từ Liêm, Hà Nội",
        description:
          "Cụm sân bóng lớn nhất khu vực, 8 sân 5 người, 4 sân 7 người. Parking rộng rãi.",
        sport_type: "FOOTBALL",
        images: [
          "https://images.unsplash.com/photo-1459865264687-595d652de67e?w=800",
        ],
        rating: 4.8,
        total_reviews: 56,
        phone: "0901111111",
        open_time: "06:00",
        close_time: "23:00",
      },
    ]);
    console.log("Created facilities");

    // Create Pitches
    const pitches = await Pitch.create([
      {
        facility_id: facilities[0]._id,
        pitch_name: "Sân 5A",
        price_per_hour: 300000,
        peak_price_per_hour: 450000,
      },
      {
        facility_id: facilities[0]._id,
        pitch_name: "Sân 5B",
        price_per_hour: 300000,
        peak_price_per_hour: 450000,
      },
      {
        facility_id: facilities[0]._id,
        pitch_name: "Sân 7 người",
        price_per_hour: 500000,
        peak_price_per_hour: 700000,
        pitch_type: "7-a-side",
      },
      {
        facility_id: facilities[1]._id,
        pitch_name: "Sân số 1",
        price_per_hour: 250000,
        peak_price_per_hour: 400000,
      },
      {
        facility_id: facilities[1]._id,
        pitch_name: "Sân số 2",
        price_per_hour: 250000,
        peak_price_per_hour: 400000,
      },
      {
        facility_id: facilities[2]._id,
        pitch_name: "Sân Cầu Lông 1",
        price_per_hour: 120000,
        peak_price_per_hour: 180000,
      },
      {
        facility_id: facilities[2]._id,
        pitch_name: "Sân Cầu Lông 2",
        price_per_hour: 120000,
        peak_price_per_hour: 180000,
      },
      {
        facility_id: facilities[2]._id,
        pitch_name: "Sân Cầu Lông 3",
        price_per_hour: 150000,
        peak_price_per_hour: 200000,
        pitch_type: "premium",
      },
      {
        facility_id: facilities[3]._id,
        pitch_name: "Sân A",
        price_per_hour: 100000,
        peak_price_per_hour: 150000,
      },
      {
        facility_id: facilities[3]._id,
        pitch_name: "Sân B",
        price_per_hour: 100000,
        peak_price_per_hour: 150000,
      },
      {
        facility_id: facilities[4]._id,
        pitch_name: "Sân Mini 1",
        price_per_hour: 350000,
        peak_price_per_hour: 500000,
      },
      {
        facility_id: facilities[4]._id,
        pitch_name: "Sân Mini 2",
        price_per_hour: 350000,
        peak_price_per_hour: 500000,
      },
      {
        facility_id: facilities[4]._id,
        pitch_name: "Sân 7A",
        price_per_hour: 550000,
        peak_price_per_hour: 750000,
        pitch_type: "7-a-side",
      },
      {
        facility_id: facilities[4]._id,
        pitch_name: "Sân 7B",
        price_per_hour: 550000,
        peak_price_per_hour: 750000,
        pitch_type: "7-a-side",
      },
    ]);
    console.log("Created pitches");

    // Create Bookings
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const dayAfter = new Date(today);
    dayAfter.setDate(today.getDate() + 2);
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const twoDaysAgo = new Date(today);
    twoDaysAgo.setDate(today.getDate() - 2);

    await Booking.create([
      {
        user_id: users[3]._id,
        pitch_id: pitches[0]._id,
        facility_id: facilities[0]._id,
        booking_date: today,
        start_time: "18:00",
        end_time: "19:00",
        total_price: 450000,
        deposit_amount: 135000,
        status: "PAID",
        payment_method: "MOMO",
      },
      {
        user_id: users[4]._id,
        pitch_id: pitches[0]._id,
        facility_id: facilities[0]._id,
        booking_date: today,
        start_time: "19:00",
        end_time: "20:00",
        total_price: 450000,
        deposit_amount: 135000,
        status: "PAID",
        payment_method: "VNPAY",
      },
      {
        user_id: users[5]._id,
        pitch_id: pitches[1]._id,
        facility_id: facilities[0]._id,
        booking_date: tomorrow,
        start_time: "17:00",
        end_time: "18:00",
        total_price: 450000,
        deposit_amount: 135000,
        status: "PENDING",
      },
      {
        user_id: users[3]._id,
        pitch_id: pitches[5]._id,
        facility_id: facilities[2]._id,
        booking_date: today,
        start_time: "08:00",
        end_time: "10:00",
        total_price: 240000,
        deposit_amount: 72000,
        status: "PAID",
        payment_method: "CASH",
      },
      {
        user_id: users[6]._id,
        pitch_id: pitches[5]._id,
        facility_id: facilities[2]._id,
        booking_date: tomorrow,
        start_time: "17:00",
        end_time: "19:00",
        total_price: 360000,
        deposit_amount: 108000,
        status: "PENDING",
      },
      {
        user_id: users[4]._id,
        pitch_id: pitches[10]._id,
        facility_id: facilities[4]._id,
        booking_date: dayAfter,
        start_time: "15:00",
        end_time: "16:00",
        total_price: 350000,
        deposit_amount: 105000,
        status: "PENDING",
      },
      {
        user_id: users[5]._id,
        pitch_id: pitches[2]._id,
        facility_id: facilities[0]._id,
        booking_date: yesterday,
        start_time: "18:00",
        end_time: "20:00",
        total_price: 1400000,
        deposit_amount: 420000,
        status: "COMPLETED",
        payment_method: "VNPAY",
      },
      {
        user_id: users[3]._id,
        pitch_id: pitches[8]._id,
        facility_id: facilities[3]._id,
        booking_date: twoDaysAgo,
        start_time: "09:00",
        end_time: "11:00",
        total_price: 200000,
        deposit_amount: 60000,
        status: "COMPLETED",
        payment_method: "MOMO",
      },
    ]);
    console.log("Created bookings");

    // Create Match Requests
    await MatchRequest.create([
      {
        user_id: users[3]._id,
        facility_id: facilities[0]._id,
        play_date: tomorrow,
        play_time: "19:00",
        type: "FIND_OPPONENT",
        sport_type: "FOOTBALL",
        message:
          "Cần tìm đội đá giao hữu tối mai tại sân Thành Công. Đội mình trình độ trung bình, đá vui là chính!",
        status: "OPEN",
      },
      {
        user_id: users[4]._id,
        facility_id: facilities[2]._id,
        play_date: dayAfter,
        play_time: "18:00",
        type: "FIND_TEAMMATE",
        sport_type: "BADMINTON",
        slots_needed: 1,
        message:
          "Thiếu 1 bạn đánh đôi cầu lông tối nay tại CLB Ngôi Sao, ai rảnh inbox mình nhé!",
        status: "OPEN",
      },
      {
        user_id: users[5]._id,
        facility_id: facilities[4]._id,
        play_date: tomorrow,
        play_time: "17:00",
        type: "FIND_OPPONENT",
        sport_type: "FOOTBALL",
        message:
          "Team mình cần tìm đối kèo 5 người tại Mỹ Đình. Trình B+, đá fair play.",
        status: "OPEN",
      },
      {
        user_id: users[6]._id,
        facility_id: facilities[0]._id,
        play_date: dayAfter,
        play_time: "20:00",
        type: "FIND_TEAMMATE",
        sport_type: "FOOTBALL",
        slots_needed: 3,
        message:
          "Đội đang thiếu 3 slot cho trận đá phủi cuối tuần. Ai muốn tham gia liên hệ mình.",
        status: "OPEN",
      },
    ]);
    console.log("Created match requests");

    console.log("\n✅ Seed data completed successfully!");
    console.log("\n📧 Demo accounts:");
    console.log("  Admin:  admin@sportbooker.vn / 123456");
    console.log("  Owner1: owner1@sportbooker.vn / 123456");
    console.log("  Owner2: owner2@sportbooker.vn / 123456");
    console.log("  Player: player1@sportbooker.vn / 123456");
    process.exit(0);
  } catch (error) {
    console.error("Seed failed:", error);
    process.exit(1);
  }
};

seedData();
