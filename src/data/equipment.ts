// Placeholder catalogue until the equipment table exists in Supabase.
export type Equipment = {
  slug: string;
  name: string;
  category: "Robots" | "Microcontrollers" | "Sensors" | "Fabrication";
  description: string;
  /** Number of units the lab owns. */
  quantity: number;
  /** Longest single booking allowed, in hours. */
  maxHours: number;
  location: string;
};

export const equipment: Equipment[] = [
  {
    slug: "turtlebot-4",
    name: "TurtleBot 4",
    category: "Robots",
    description:
      "ROS 2 mobile robot with LiDAR and depth camera, ideal for navigation and SLAM projects.",
    quantity: 4,
    maxHours: 4,
    location: "Bay A",
  },
  {
    slug: "robot-arm",
    name: "Collaborative Robot Arm",
    category: "Robots",
    description:
      "Six-axis desktop cobot for pick-and-place and motion planning. Induction required.",
    quantity: 1,
    maxHours: 2,
    location: "Bay C",
  },
  {
    slug: "raspberry-pi-5",
    name: "Raspberry Pi 5 Kit",
    category: "Microcontrollers",
    description:
      "Pi 5 with case, power supply, camera module and a breadboard starter pack.",
    quantity: 12,
    maxHours: 8,
    location: "Store room",
  },
  {
    slug: "arduino-uno",
    name: "Arduino Uno Starter Kit",
    category: "Microcontrollers",
    description:
      "Uno R4 board with motors, servos, sensors and jumper leads for prototyping.",
    quantity: 15,
    maxHours: 8,
    location: "Store room",
  },
  {
    slug: "lidar-sensor",
    name: "2D LiDAR Sensor",
    category: "Sensors",
    description:
      "360° laser range scanner with USB interface for mapping and obstacle detection.",
    quantity: 3,
    maxHours: 4,
    location: "Bay A",
  },
  {
    slug: "3d-printer",
    name: "FDM 3D Printer",
    category: "Fabrication",
    description:
      "Desktop 3D printer for custom brackets, chassis and mounts. PLA and PETG supplied.",
    quantity: 2,
    maxHours: 6,
    location: "Maker corner",
  },
];
