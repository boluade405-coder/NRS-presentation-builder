export interface Project {
  id: string;
  name: string;
  color: string;
  locked?: boolean;
  team?: boolean;
}

export interface Template {
  id: number;
  title: string;
  subtitle: string;
  img: string;
  category?: string;
}

export interface CarouselItem {
  id: number;
  tag: string;
  title: string;
  cta: string;
  image: string;
  dark?: boolean;
}

export interface NotificationItem {
  id: number;
  time: string;
  image: string;
  title: string;
  body: string;
  link: string;
}

export interface ToolCategory {
  label: string;
  bg: string;
  color: string;
}
