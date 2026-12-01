"use client";
import React from 'react';
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { MapPin, Clock, ArrowUp, Activity } from 'lucide-react';
import Image from "next/image";

// v3 archive: the live Strava feed (latest public run + Google Maps route) is retired.
// This keeps the card's layout so the page still looks the way it did.
const MetricDisplay = ({
  Icon,
  value,
  label
}: {
  Icon: typeof MapPin;
  value: string;
  label: string;
}) => (
  <div className="flex flex-col items-center">
    <Icon className="h-5 w-5 mb-1 text-sage" />
    <span className="font-medium">{value}</span>
    <span className="text-xs text-gray-500">{label}</span>
  </div>
);

const StravaWidget = () => {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="p-4 pb-0">
        <h3 className="text-lg font-semibold">Latest Activity</h3>
      </CardHeader>
      <CardContent className="p-4 flex-grow flex flex-col">
        <div className="relative w-full aspect-square max-h-64 rounded-lg overflow-hidden mb-4 bg-gray-800">
          <Image
            src="/img/running2.webp"
            alt="Racing for Idaho"
            fill
            className="object-cover object-top opacity-70"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <div className="text-center space-y-2 px-4">
              <Activity className="h-10 w-10 text-white mx-auto" />
              <p className="text-white text-sm font-medium">Live Strava feed retired with v3</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-sm mt-auto">
          <MetricDisplay Icon={MapPin} value="— mi" label="Distance" />
          <MetricDisplay Icon={Clock} value="—" label="Time" />
          <MetricDisplay Icon={ArrowUp} value="— ft" label="Elevation" />
        </div>
      </CardContent>
    </Card>
  );
};

export default StravaWidget;
