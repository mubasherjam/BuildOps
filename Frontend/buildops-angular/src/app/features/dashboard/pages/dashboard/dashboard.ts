import { Component, computed } from '@angular/core';

import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

import { RouterLink } from '@angular/router';

interface DashboardStat {
  title: string;
  value: number;
  icon: string;
  color: string;
  description: string;
}

@Component({
  selector: 'app-dashboard',
  imports: [
    MatCardModule,
    MatIconModule,
    RouterLink
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard {

  readonly stats: DashboardStat[] = [

    {
      title: 'Total Equipment',
      value: 248,
      icon: 'construction',
      color: 'blue',
      description: 'Registered equipment'
    },

    {
      title: 'Available Equipment',
      value: 166,
      icon: 'check_circle',
      color: 'green',
      description: 'Ready for deployment'
    },

    {
      title: 'On Rent',
      value: 64,
      icon: 'assignment',
      color: 'orange',
      description: 'Currently rented'
    },

    {
      title: 'Under Maintenance',
      value: 18,
      icon: 'build',
      color: 'red',
      description: 'Temporarily unavailable'
    }

  ];

  readonly utilization = computed(() =>
    Math.round(
      (this.stats[2].value / this.stats[0].value) * 100
    )
  );

  readonly equipmentCategories = [

    { name: 'Excavators', count: 72 },
    { name: 'Cranes', count: 48 },
    { name: 'Dump Trucks', count: 64 },
    { name: 'Generators', count: 38 },
    { name: 'Other Equipment', count: 26 }

  ];

  readonly recentRentals = [

    {
      reference: 'RNT-1001',
      equipment: 'CAT 320 Excavator',
      client: 'BuildTech Construction',
      status: 'Active'
    },

    {
      reference: 'RNT-1002',
      equipment: 'Mobile Crane',
      client: 'Prime Infrastructure',
      status: 'Active'
    },

    {
      reference: 'RNT-1003',
      equipment: 'Dump Truck',
      client: 'Metro Builders',
      status: 'Pending'
    },

    {
      reference: 'RNT-1004',
      equipment: 'Diesel Generator',
      client: 'Urban Developers',
      status: 'Returned'
    }

  ];

}