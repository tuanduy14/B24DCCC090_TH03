export default [
	{
		path: '/user',
		layout: false,
		routes: [
			{
				path: '/user/login',
				layout: false,
				name: 'login',
				component: './user/Login',
			},
			{
				path: '/user',
				redirect: '/user/login',
			},
		],
	},

	// DANH MUC HE THONG
	// {
	// 	name: 'DanhMuc',
	// 	path: '/danh-muc',
	// 	icon: 'copy',
	// 	routes: [
	// 		{
	// 			name: 'ChucVu',
	// 			path: 'chuc-vu',
	// 			component: './DanhMuc/ChucVu',
	// 		},
	// 	],
	// },

	// QUAN LY LICH HEN
	{
		name: 'Lịch hẹn',
		path: '/lich-hen',
		icon: 'CalendarOutlined',
		routes: [
			{
				path: '/lich-hen',
				redirect: '/lich-hen/tong-quan',
			},
			{
				name: 'Tổng quan',
				path: '/lich-hen/tong-quan',
				icon: 'DashboardOutlined',
				component: './lichhen/TongQuan',
			},
			{
				name: 'Lịch hẹn',
				path: '/lich-hen/danh-sach',
				icon: 'ScheduleOutlined',
				component: './lichhen/DanhSachLichHen',
			},
			{
				name: 'Nhân viên',
				path: '/lich-hen/nhan-vien',
				icon: 'TeamOutlined',
				component: './lichhen/NhanVien',
			},
			{
				name: 'Dịch vụ',
				path: '/lich-hen/dich-vu',
				icon: 'AppstoreOutlined',
				component: './lichhen/DichVu',
			},
			{
				name: 'Đánh giá',
				path: '/lich-hen/danh-gia',
				icon: 'StarOutlined',
				component: './lichhen/DanhGia',
			},
			{
				name: 'Thống kê',
				path: '/lich-hen/thong-ke',
				icon: 'BarChartOutlined',
				component: './lichhen/ThongKe',
			},
		],
	},

// 	{
// 		path: '/notification',
// 		routes: [
// 			{
// 				path: './subscribe',
// 				exact: true,
// 				component: './ThongBao/Subscribe',
// 			},
// 			{
// 				path: './check',
// 				exact: true,
// 				component: './ThongBao/Check',
// 			},
// 			{
// 				path: './',
// 				exact: true,
// 				component: './ThongBao/NotifOneSignal',
// 			},
// 		],
// 		layout: false,
// 		hideInMenu: true,
// 	},
// 	{
// 		path: '/',
// 	},
// 	{
// 		path: '/403',
// 		component: './exception/403/403Page',
// 		layout: false,
// 	},
// 	{
// 		path: '/hold-on',
// 		component: './exception/DangCapNhat',
// 		layout: false,
// 	},
// 	{
// 		component: './exception/404',
// 	},
];