export interface TrainStop{
  stationId:string;
  arrival:string|null;
  departure:string|null;

}

export interface Train{
  id:string;
  name:string
  stops: readonly TrainStop[];

}

export const trains: readonly Train []=[
  {
    id: "t101",
    name: "Padma Demo Express",
    stops: [
      { stationId: "dhaka", arrival: null, departure: "06:00" },
      { stationId: "rajshahi", arrival: "12:30", departure: null },
    ],
  },
  {
    id: "t102",
    name: "Meghna Demo Express",
    stops: [
      { stationId: "dhaka", arrival: null, departure: "07:30" },
      { stationId: "cumilla", arrival: "09:15", departure: "09:20" },
      { stationId: "chattogram", arrival: "13:00", departure: null },
    ],
  },
  {
    id: "t103",
    name: "Karnaphuli Demo Return",
    stops: [
      { stationId: "chattogram", arrival: null, departure: "14:00" },
      { stationId: "cumilla", arrival: "17:40", departure: "17:45" },
      { stationId: "dhaka", arrival: "19:30", departure: null },
    ],
  },
  {
    id: "t104",
    name: "Surma Demo Mail",
    stops: [
      { stationId: "dhaka", arrival: null, departure: "08:00" },
      { stationId: "sylhet", arrival: "14:30", departure: null },
    ],
  },
  {
    id: "t105",
    name: "Sundarban Demo Express",
    stops: [
      { stationId: "dhaka", arrival: null, departure: "22:00" },
      { stationId: "khulna", arrival: "06:00", departure: null },
    ],
  },
  {
    id: "t106",
    name: "Tista Demo Express",
    stops: [
      { stationId: "dhaka", arrival: null, departure: "09:00" },
      { stationId: "rangpur", arrival: "16:30", departure: null },
    ],
  },
  {
    id: "t107",
    name: "Brahmaputra Demo Local",
    stops: [
      { stationId: "dhaka", arrival: null, departure: "10:00" },
      { stationId: "mymensingh", arrival: "13:00", departure: null },
    ],
  },
]